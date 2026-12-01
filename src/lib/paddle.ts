// Client-side Paddle.js loader. The client-side token comes from
// VITE_PADDLE_CLIENT_TOKEN: "test_…" for the sandbox, "live_…" for production.
import { initializePaddle, type Paddle } from "@paddle/paddle-js";

export type PaymentsEnv = "sandbox" | "live";

const clientToken = import.meta.env["VITE_PADDLE_CLIENT_TOKEN"] as string | undefined;

/**
 * Which Paddle environment this build talks to. Only used to READ membership, so
 * it never throws: existing members keep access even if checkout isn't configured.
 * Opening checkout needs a real token (see `getPaddle`).
 */
export function getPaymentsEnvironment(): PaymentsEnv {
  return clientToken?.startsWith("test_") ? "sandbox" : "live";
}

export function isCheckoutConfigured(): boolean {
  return Boolean(clientToken?.startsWith("test_") || clientToken?.startsWith("live_"));
}

let paddlePromise: Promise<Paddle | undefined> | null = null;

export function getPaddle(): Promise<Paddle | undefined> {
  if (!isCheckoutConfigured()) {
    return Promise.reject(
      new Error("Paddle is not configured for this build (VITE_PADDLE_CLIENT_TOKEN)."),
    );
  }
  if (!paddlePromise) {
    paddlePromise = initializePaddle({
      environment: getPaymentsEnvironment() === "sandbox" ? "sandbox" : "production",
      token: clientToken as string,
    });
  }
  return paddlePromise;
}

export type CheckoutRequest = {
  priceId: string;
  email?: string;
  discountCode?: string;
  customData: Record<string, string>;
  successUrl: string;
  locale?: string;
};

/** Opens Paddle's overlay checkout for a subscription the server has already validated. */
export async function openPaddleCheckout(req: CheckoutRequest): Promise<void> {
  const paddle = await getPaddle();
  if (!paddle) throw new Error("Paddle.js failed to load");
  paddle.Checkout.open({
    items: [{ priceId: req.priceId, quantity: 1 }],
    ...(req.email ? { customer: { email: req.email } } : {}),
    ...(req.discountCode ? { discountCode: req.discountCode } : {}),
    customData: req.customData,
    settings: {
      displayMode: "overlay",
      successUrl: req.successUrl,
      ...(req.locale ? { locale: req.locale } : {}),
    },
  });
}
