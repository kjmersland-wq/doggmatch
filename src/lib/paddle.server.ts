// Server-only Paddle helpers: REST calls (customer portal, partner discount)
// and webhook signature verification. Reads secrets from the environment.
import type { PaymentsEnv } from "@/lib/paddle";

const getEnv = (key: string): string => {
  const value = process.env[key];
  if (!value) throw new Error(`${key} is not configured`);
  return value;
};

const prefix = (env: PaymentsEnv) => (env === "sandbox" ? "PADDLE_SANDBOX" : "PADDLE_LIVE");
const API_BASE: Record<PaymentsEnv, string> = {
  sandbox: "https://sandbox-api.paddle.com",
  live: "https://api.paddle.com",
};

/** Paddle price id for a plan: PADDLE_{SANDBOX|LIVE}_PRICE_{MONTHLY|YEARLY}. */
export function paddlePriceId(env: PaymentsEnv, plan: "monthly" | "yearly"): string {
  return getEnv(`${prefix(env)}_PRICE_${plan.toUpperCase()}`);
}

/** Reverse lookup, used by the webhook when custom data is missing. */
export function planForPaddlePrice(
  env: PaymentsEnv,
  priceId: string | null | undefined,
): "monthly" | "yearly" | null {
  if (!priceId) return null;
  if (process.env[`${prefix(env)}_PRICE_MONTHLY`] === priceId) return "monthly";
  if (process.env[`${prefix(env)}_PRICE_YEARLY`] === priceId) return "yearly";
  return null;
}

export async function paddleFetch<T = any>(
  env: PaymentsEnv,
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const res = await fetch(`${API_BASE[env]}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${getEnv(`${prefix(env)}_API_KEY`)}`,
      "Content-Type": "application/json",
      "Paddle-Version": "1",
      ...(init.headers ?? {}),
    },
    signal: AbortSignal.timeout(10_000),
  });
  const body = (await res.json().catch(() => null)) as any;
  if (!res.ok) {
    const detail = body?.error?.detail ?? body?.error?.code ?? res.statusText;
    throw new Error(`Paddle ${res.status}: ${detail}`);
  }
  return body as T;
}

export function getPaddleErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Paddle request failed";
}

/** Verifies the Paddle-Signature header (`ts=…;h1=…`) against the endpoint secret. */
export async function verifyPaddleWebhook(req: Request, env: PaymentsEnv): Promise<PaddleEvent> {
  const header = req.headers.get("paddle-signature");
  const body = await req.text();
  const secret = getEnv(`${prefix(env)}_WEBHOOK_SECRET`);
  if (!header || !body) throw new Error("Missing signature or body");

  let ts: string | undefined;
  const h1: string[] = [];
  for (const part of header.split(";")) {
    const [k, v] = part.split("=", 2);
    if (k === "ts" && v) ts = v;
    if (k === "h1" && v) h1.push(v);
  }
  if (!ts || h1.length === 0) throw new Error("Invalid signature format");

  // Paddle's own SDKs reject events whose timestamp is more than 5 seconds from now.
  if (Math.abs(Date.now() / 1000 - Number(ts)) > 5)
    throw new Error("Webhook timestamp outside tolerance");

  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signed = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${ts}:${body}`));
  const expected = Buffer.from(new Uint8Array(signed)).toString("hex");

  const ok = h1.some((sig) => {
    if (sig.length !== expected.length) return false;
    let diff = 0;
    for (let i = 0; i < sig.length; i++) diff |= sig.charCodeAt(i) ^ expected.charCodeAt(i);
    return diff === 0;
  });
  if (!ok) throw new Error("Invalid webhook signature");
  return JSON.parse(body) as PaddleEvent;
}

export type PaddleEvent = {
  event_id: string;
  event_type: string;
  occurred_at: string;
  data: any;
};
