import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { PlanId } from "./plans";
import { founderEmailFromClaims, isFounderEmail } from "./founder";
import { PURCHASES_ENABLED, PURCHASES_PAUSED_ERROR } from "@/lib/purchases";
import type { PaymentsEnv } from "@/lib/paddle";

export type MembershipStatus = {
  subscribed: boolean;
  plan: PlanId | null;
  renewsAt: string | null;
  cancelsAtPeriodEnd: boolean;
  /** Founder account — permanent, granted without a paid subscription. */
  lifetime: boolean;
};

/** Stable plan keys stored in subscriptions.price_id (the real Paddle price ids differ per environment). */
export const PRICE_FOR_PLAN: Record<PlanId, string> = {
  monthly: "plus_monthly",
  yearly: "plus_yearly",
};

function planForPrice(priceId: string | null | undefined): PlanId | null {
  if (priceId === "plus_yearly") return "yearly";
  if (priceId === "plus_monthly") return "monthly";
  return null;
}

/** Partner benefit: 25% off the first 12 months, a discount code in Paddle. */
export const PARTNER_DISCOUNT_CODE = "DMPARTNER25";

/**
 * Makes sure the shared partner discount exists in Paddle (25% for the first
 * 12 billing periods) and returns its checkout code. Created lazily the first
 * time a partner code is used, then reused.
 */
async function ensurePartnerDiscount(env: PaymentsEnv): Promise<string> {
  const { paddleFetch } = await import("@/lib/paddle.server");
  const found = await paddleFetch<{ data: Array<{ id: string; code: string | null }> }>(
    env,
    `/discounts?code=${encodeURIComponent(PARTNER_DISCOUNT_CODE)}`,
  );
  if (found.data?.some((d) => d.code === PARTNER_DISCOUNT_CODE)) return PARTNER_DISCOUNT_CODE;
  await paddleFetch(env, "/discounts", {
    method: "POST",
    body: JSON.stringify({
      amount: "25",
      description: "DoggMatch partner — 25% off the first year",
      type: "percentage",
      enabled_for_checkout: true,
      code: PARTNER_DISCOUNT_CODE,
      recur: true,
      maximum_recurring_intervals: 12,
    }),
  });
  return PARTNER_DISCOUNT_CODE;
}

export type PlusCheckoutPayload = {
  priceId: string;
  email: string | null;
  discountCode: string | null;
  customData: Record<string, string>;
  successUrl: string;
};

/**
 * Starts a DoggMatch+ checkout: validates the plan and any partner code,
 * records the referral, and returns what Paddle.js needs to open the overlay.
 * (Paddle is the merchant of record: it collects payment, handles VAT and
 * sends the receipt.)
 */
export const createPlusCheckout = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (data: { plan: PlanId; code?: string; successPath?: string; environment: PaymentsEnv }) => {
      if (data?.plan !== "monthly" && data?.plan !== "yearly") throw new Error("Unknown plan");
      if (data?.environment !== "sandbox" && data?.environment !== "live")
        throw new Error("Unknown environment");
      const path =
        typeof data.successPath === "string" && /^\/[a-z/-]{0,40}$/.test(data.successPath)
          ? data.successPath
          : "/checkout/success";
      return {
        plan: data.plan,
        code: typeof data.code === "string" ? data.code.trim().toUpperCase().slice(0, 40) : "",
        successPath: path,
        environment: data.environment,
      };
    },
  )
  .handler(async ({ data, context }): Promise<PlusCheckoutPayload | { error: string }> => {
    if (!PURCHASES_ENABLED) return { error: PURCHASES_PAUSED_ERROR };
    const email = (context.claims?.email as string | undefined) ?? null;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    let partnerId: string | null = null;
    if (data.code) {
      const { data: row } = await supabaseAdmin
        .from("partners")
        .select("id")
        .eq("code", data.code)
        .eq("status", "approved")
        .maybeSingle();
      partnerId = (row as { id: string } | null)?.id ?? null;
    }

    if (partnerId) {
      const { error } = await supabaseAdmin.from("partner_referrals").insert({
        partner_id: partnerId,
        user_id: context.userId,
        code: data.code,
        plan: data.plan,
        status: "started",
      });
      if (error) console.error("[plus] referral record failed", error.message);
    }

    try {
      const { paddlePriceId } = await import("@/lib/paddle.server");
      const priceId = paddlePriceId(data.environment, data.plan);
      const discountCode = partnerId ? await ensurePartnerDiscount(data.environment) : null;
      const { trustedOrigin } = await import("@/lib/trusted-origin");

      return {
        priceId,
        email,
        discountCode,
        successUrl: `${trustedOrigin()}${data.successPath}`,
        // Paddle copies custom data onto the transaction and the subscription,
        // which is how the webhook knows whose membership to activate.
        customData: {
          userId: context.userId,
          site: "doggmatch.com",
          plan: data.plan,
          ...(partnerId ? { partnerCode: data.code } : {}),
        },
      };
    } catch (error) {
      const { getPaddleErrorMessage } = await import("@/lib/paddle.server");
      console.error("[plus] paddle checkout failed", getPaddleErrorMessage(error));
      return { error: getPaddleErrorMessage(error) };
    }
  });

/** Does this partner code exist and is it live? Used before checkout. */
export const checkPartnerCode = createServerFn({ method: "POST" })
  .inputValidator((data: { code: string }) => ({
    code: String(data?.code ?? "")
      .trim()
      .toUpperCase()
      .slice(0, 40),
  }))
  .handler(async ({ data }): Promise<{ valid: boolean; company: string | null }> => {
    if (!data.code) return { valid: false, company: null };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row } = await supabaseAdmin
      .from("partners")
      .select("company")
      .eq("code", data.code)
      .eq("status", "approved")
      .maybeSingle();
    return { valid: Boolean(row), company: (row as { company: string } | null)?.company ?? null };
  });

/** After a successful checkout, mark the partner referral as joined. */
export const confirmPartnerReferral = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<{ ok: boolean }> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("partner_referrals")
      .update({ status: "joined", confirmed_at: new Date().toISOString() })
      .eq("user_id", context.userId)
      .eq("status", "started");
    if (error) console.error("[plus] referral confirm failed", error.message);
    return { ok: !error };
  });

/** Is this person a DoggMatch+ member right now? Read from our subscriptions table. */
export const getMembership = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { environment: PaymentsEnv }) => ({
    environment: data?.environment === "live" ? ("live" as const) : ("sandbox" as const),
  }))
  .handler(async ({ data, context }): Promise<MembershipStatus> => {
    const none: MembershipStatus = {
      subscribed: false,
      plan: null,
      renewsAt: null,
      cancelsAtPeriodEnd: false,
      lifetime: false,
    };
    const email = founderEmailFromClaims(context.claims);

    // Founder accounts skip billing entirely — permanent membership by email
    // alone. Checked first, so nothing else can short-circuit past it.
    if (isFounderEmail(email)) {
      return {
        subscribed: true,
        plan: "yearly",
        renewsAt: null,
        cancelsAtPeriodEnd: false,
        lifetime: true,
      };
    }

    const { data: rows } = await context.supabase
      .from("subscriptions")
      .select("price_id, status, current_period_end, cancel_at_period_end, created_at")
      .eq("user_id", context.userId)
      .eq("environment", data.environment)
      .order("created_at", { ascending: false })
      .limit(1);

    const sub = rows?.[0] as
      | {
          price_id: string;
          status: string;
          current_period_end: string | null;
          cancel_at_period_end: boolean | null;
        }
      | undefined;
    if (!sub) return none;

    const periodEnd = sub.current_period_end ? new Date(sub.current_period_end) : null;
    const stillValid = !periodEnd || periodEnd > new Date();
    const active =
      (["active", "trialing", "past_due"].includes(sub.status) && stillValid) ||
      (sub.status === "canceled" && Boolean(periodEnd) && stillValid);
    if (!active) return none;

    const plan = planForPrice(sub.price_id);

    return {
      subscribed: true,
      plan,
      renewsAt: sub.current_period_end,
      cancelsAtPeriodEnd: Boolean(sub.cancel_at_period_end),
      lifetime: false,
    };
  });

/** Open the billing portal so people can change or cancel their membership. */
export const openBillingPortal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { environment: PaymentsEnv; returnUrl?: string }) => ({
    environment: data?.environment === "live" ? ("live" as const) : ("sandbox" as const),
    returnUrl:
      typeof data?.returnUrl === "string" && data.returnUrl.startsWith("https://")
        ? data.returnUrl
        : undefined,
  }))
  .handler(async ({ data, context }): Promise<{ url: string } | { error: string }> => {
    const { data: rows } = await context.supabase
      .from("subscriptions")
      .select("customer_id")
      .eq("user_id", context.userId)
      .eq("environment", data.environment)
      .order("created_at", { ascending: false })
      .limit(1);

    const customerId = (rows?.[0] as { customer_id: string | null } | undefined)?.customer_id;
    if (!customerId) throw new Error("There's no membership on this account yet.");

    try {
      const { paddleFetch } = await import("@/lib/paddle.server");
      const res = await paddleFetch<{ data: { urls: { general: { overview: string } } } }>(
        data.environment,
        `/customers/${encodeURIComponent(customerId)}/portal-sessions`,
        { method: "POST", body: JSON.stringify({}) },
      );
      return { url: res.data.urls.general.overview };
    } catch (error) {
      const { getPaddleErrorMessage } = await import("@/lib/paddle.server");
      return { error: getPaddleErrorMessage(error) };
    }
  });
