// Forwards verified Paddle payment events to KM TECH LABS (km-techlabs.com).
// Matches the receiver at /api/public/ingest/payments: Bearer auth with the
// shared secret DOGGMATCH_INGEST_SECRET, one event per POST.
// Never throws: a failed forward must not make Paddle retry the webhook.

const DEFAULT_URL = "https://www.km-techlabs.com/api/public/ingest/payments";

type IngestType = "payment" | "discount" | "subscription_created" | "subscription_canceled";

function mapType(eventType: string): IngestType {
  if (eventType === "subscription.canceled") return "subscription_canceled";
  if (eventType === "subscription.created") return "subscription_created";
  return "payment"; // transaction.completed
}

// Paddle amounts are strings in the currency's lowest denomination (cents); the receiver stores major units.
function toMajor(minor: unknown): number {
  const n = Number(minor);
  return Number.isFinite(n) ? n / 100 : 0;
}

export async function forwardToKmTechlabs(
  event: { event_id: string; event_type: string; occurred_at?: string; data?: any },
  _env: string,
) {
  try {
    const obj = event.data ?? {};
    const type = mapType(event.event_type);

    // Transactions carry totals; subscriptions carry the price on the first item.
    const item = obj.items?.[0];
    const totals = obj.details?.totals;
    const amount = toMajor(totals?.total ?? item?.price?.unit_price?.amount ?? 0);
    const discountTotal = toMajor(totals?.discount ?? 0);
    const currency = String(
      totals?.currency_code ?? obj.currency_code ?? item?.price?.unit_price?.currency_code ?? "EUR",
    ).toUpperCase();
    const plan = obj.custom_data?.plan ?? item?.price?.id ?? null;
    const occurred = event.occurred_at ?? new Date().toISOString();

    const payload = {
      site: "doggmatch.com",
      id: event.event_id ?? obj.id ?? `${event.event_type}-${Date.now()}`,
      type,
      status: String(obj.status ?? event.event_type),
      amount,
      discount: discountTotal,
      currency,
      customer: obj.customer_id ?? undefined,
      plan,
      occurred_at: occurred,
    };

    const url = process.env["KM_TECHLABS_WEBHOOK_URL"] || DEFAULT_URL;
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    const secret = process.env["DOGGMATCH_INGEST_SECRET"];
    if (secret) headers["Authorization"] = `Bearer ${secret}`;

    const res = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok)
      console.warn("KM TECH LABS forward failed:", res.status, await res.text().catch(() => ""));

    if (type !== "payment" && discountTotal > 0) {
      const res2 = await fetch(url, {
        method: "POST",
        headers,
        body: JSON.stringify({
          ...payload,
          id: `${payload.id}-discount`,
          type: "discount",
          amount: 0,
        }),
        signal: AbortSignal.timeout(5000),
      });
      if (!res2.ok) console.warn("KM TECH LABS discount forward failed:", res2.status);
    }
  } catch (e) {
    console.warn("KM TECH LABS forward error:", e);
  }
}
