import { PURCHASES_ENABLED } from "@/lib/purchases";

const clientToken = import.meta.env["VITE_PADDLE_CLIENT_TOKEN"] as string | undefined;

/** Test-mode notice for the preview; renders nothing once live keys are in place. */
export function PaymentTestModeBanner() {
  if (!PURCHASES_ENABLED) return null;
  if (!clientToken) {
    return (
      <div className="w-full border-b border-red-300 bg-red-100 px-4 py-2 text-center text-sm text-red-800">
        Production checkout is not configured. Add the Paddle client-side token
        (VITE_PADDLE_CLIENT_TOKEN) to accept real payments.
      </div>
    );
  }
  if (clientToken.startsWith("test_")) {
    return (
      <div className="w-full border-b border-orange-300 bg-orange-100 px-4 py-2 text-center text-sm text-orange-800">
        All payments made in this environment use the Paddle sandbox (test mode).
      </div>
    );
  }
  return null;
}
