import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { verifyPaddleWebhook, planForPaddlePrice, type PaddleEvent } from "@/lib/paddle.server";
import type { PaymentsEnv } from "@/lib/paddle";
import { forwardToKmTechlabs } from "@/lib/km-techlabs.server";

let _supabase: ReturnType<typeof createClient<Database>> | null = null;
function getSupabase() {
  if (!_supabase) {
    _supabase = createClient<Database>(
      process.env["SUPABASE_URL"]!,
      process.env["SUPABASE_SERVICE_ROLE_KEY"]!,
    );
  }
  return _supabase;
}

/** Upserts a Paddle subscription entity into our subscriptions table. */
async function syncSubscription(sub: any, env: PaymentsEnv) {
  if (!sub?.id) return;
  const userId = sub.custom_data?.userId;
  const item = sub.items?.[0];
  const paddlePriceId: string | undefined = item?.price?.id;
  // Store the stable plan key (plus_monthly / plus_yearly): Paddle price ids differ per environment.
  const plan = sub.custom_data?.plan ?? planForPaddlePrice(env, paddlePriceId);
  const priceId = plan === "monthly" || plan === "yearly" ? `plus_${plan}` : (paddlePriceId ?? "");

  const row = {
    subscription_id: sub.id as string,
    customer_id: String(sub.customer_id ?? ""),
    product_id: String(item?.price?.product_id ?? item?.product?.id ?? ""),
    price_id: priceId,
    status: String(sub.status ?? "active"),
    current_period_start: sub.current_billing_period?.starts_at ?? null,
    current_period_end: sub.current_billing_period?.ends_at ?? null,
    cancel_at_period_end: sub.scheduled_change?.action === "cancel",
    environment: env,
    updated_at: new Date().toISOString(),
  };

  if (userId) {
    await getSupabase()
      .from("subscriptions")
      .upsert({ ...row, user_id: userId }, { onConflict: "subscription_id" });
  } else {
    await getSupabase()
      .from("subscriptions")
      .update(row)
      .eq("subscription_id", row.subscription_id);
  }
}

async function handleWebhook(req: Request, env: PaymentsEnv) {
  const event: PaddleEvent = await verifyPaddleWebhook(req, env);

  switch (event.event_type) {
    case "subscription.created":
    case "subscription.activated":
    case "subscription.trialing":
    case "subscription.updated":
    case "subscription.past_due":
    case "subscription.paused":
    case "subscription.resumed":
    case "subscription.canceled":
      await syncSubscription(event.data, env);
      if (
        event.event_type === "subscription.created" ||
        event.event_type === "subscription.canceled"
      ) {
        await forwardToKmTechlabs(event, env);
      }
      break;
    case "transaction.completed":
      // Payment settled (first charge or renewal). Subscription state is synced above; forward for reporting.
      await forwardToKmTechlabs(event, env);
      break;
    default:
      console.log("Unhandled Paddle event:", event.event_type);
  }
}

export const Route = createFileRoute("/api/public/payments/webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const rawEnv = new URL(request.url).searchParams.get("env");
        if (rawEnv !== "sandbox" && rawEnv !== "live") {
          console.error("Webhook received with invalid or missing env query parameter:", rawEnv);
          return Response.json({ received: true, ignored: "invalid env" });
        }
        const env: PaymentsEnv = rawEnv;
        try {
          await handleWebhook(request, env);
          return Response.json({ received: true });
        } catch (e) {
          console.error("Webhook error:", e);
          return new Response("Webhook error", { status: 400 });
        }
      },
    },
  },
});
