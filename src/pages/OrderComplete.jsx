import { Link, useSearchParams } from "react-router-dom";
import MarketingLayout from "../components/layout/MarketingLayout";
import Button from "../components/ui/Button";
import { parseWhopReturnParams } from "../lib/whop";

export default function OrderComplete() {
  const [params] = useSearchParams();
  const { orderId, status, paymentId } = parseWhopReturnParams(params.toString());
  const ok = !status || status === "success" || status === "succeeded" || status === "paid";

  return (
    <MarketingLayout>
      <div className="container-app py-10 sm:py-14">
        <div className="mx-auto max-w-lg rounded-2xl border border-line bg-white p-6 text-center shadow-sm sm:p-8">
          <div className="text-3xl" aria-hidden>
            {ok ? "✅" : "⚠️"}
          </div>
          <h1 className="mt-3 font-display text-2xl font-semibold text-ink">
            {ok ? "Payment received" : "Payment incomplete"}
          </h1>
          <p className="mt-2 text-sm text-slate">
            {ok
              ? "Thank you. Whop confirmed your checkout. Our team will start on your order shortly."
              : "Your payment was canceled or did not complete. You can return to your order and try again."}
          </p>
          {orderId && (
            <p className="mt-3 text-sm text-ink">
              Order ID: <strong>{orderId}</strong>
            </p>
          )}
          {paymentId && (
            <p className="mt-1 text-xs text-slate">Payment ref: {paymentId}</p>
          )}
          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <Button to="/dashboard">Open dashboard</Button>
            <Button to="/order" variant="outline">
              New order
            </Button>
            <Link to="/" className="text-sm font-semibold text-blue hover:underline sm:self-center">
              Home
            </Link>
          </div>
        </div>
      </div>
    </MarketingLayout>
  );
}
