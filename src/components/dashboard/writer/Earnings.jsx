import { EarningsChart, MixChart } from "../Charts";
import { PaymentIconRow } from "../shared/PaymentIcons";

export default function WriterEarnings({ payments, customers, orders }) {
  const pays = Array.isArray(payments) ? payments : [];
  const ords = Array.isArray(orders) ? orders : [];
  const custs = Array.isArray(customers) ? customers : [];
  const paid = pays.filter((p) => p.status === "paid").reduce((s, p) => s + Number(p.amount || 0), 0);
  const pending = pays.filter((p) => p.status === "pending").reduce((s, p) => s + Number(p.amount || 0), 0);
  const delivered = ords.filter((o) => o.status === "delivered").length;
  const name = (id) => custs.find((c) => c.id === id)?.name || id;

  return (
    <div className="space-y-5 sm:space-y-6">
      <div>
        <h2 className="font-display text-xl font-semibold text-ink sm:text-2xl">Earnings & Payments</h2>
        <p className="mt-1 text-sm text-slate">Secure payouts — funds release after client approval.</p>
      </div>

      {/* Stats — always responsive */}
      <div className="grid grid-cols-1 gap-3 xs:grid-cols-2 sm:grid-cols-3">
        <div className="rounded-2xl border border-line bg-white p-4 sm:p-5">
          <div className="text-xs text-slate">Total paid</div>
          <div className="mt-1 font-display text-2xl font-semibold text-ink">${paid.toFixed(2)}</div>
        </div>
        <div className="rounded-2xl border border-line bg-white p-4 sm:p-5">
          <div className="text-xs text-slate">Pending (escrow)</div>
          <div className="mt-1 font-display text-2xl font-semibold text-ink">${pending.toFixed(2)}</div>
        </div>
        <div className="rounded-2xl border border-line bg-white p-4 sm:p-5 xs:col-span-2 sm:col-span-1">
          <div className="text-xs text-slate">Delivered</div>
          <div className="mt-1 font-display text-2xl font-semibold text-ink">{delivered}</div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="min-w-0 overflow-hidden rounded-2xl border border-line bg-white p-4 sm:p-5">
          <h3 className="mb-3 font-semibold text-ink">Monthly earnings</h3>
          <div className="w-full max-w-full overflow-x-auto">
            <EarningsChart />
          </div>
        </div>
        <div className="min-w-0 overflow-hidden rounded-2xl border border-line bg-white p-4 sm:p-5">
          <h3 className="mb-3 font-semibold text-ink">Category mix</h3>
          <div className="w-full max-w-full overflow-x-auto">
            <MixChart />
          </div>
        </div>
      </div>

      {/* Accepted methods */}
      <div className="rounded-2xl border border-line bg-white p-4 sm:p-5">
        <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <h3 className="font-semibold text-ink">Secure payment methods accepted</h3>
          <PaymentIconRow />
        </div>
        <p className="text-sm text-slate">Card and crypto checkout. Client funds are held until draft approval.</p>
      </div>

      {/* Payment list */}
      <div className="rounded-2xl border border-line bg-white">
        <div className="border-b border-line px-4 py-3 sm:px-5">
          <h3 className="font-semibold text-ink">Payment history</h3>
        </div>

        {/* Mobile cards */}
        <div className="space-y-2.5 p-3 sm:hidden">
          {pays.length === 0 && (
            <p className="py-8 text-center text-sm text-slate">No payments yet.</p>
          )}
          {pays.map((p) => (
            <div key={p.id} className="rounded-xl border border-line bg-slate-tint/30 p-3.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-ink">{p.id}</div>
                  <div className="mt-0.5 truncate text-xs text-slate">
                    {name(p.customerId)} · {p.orderId}
                  </div>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[0.7rem] font-semibold ${
                    p.status === "paid" ? "bg-green-50 text-green-800" : "bg-amber-50 text-amber-800"
                  }`}
                >
                  {p.status}
                </span>
              </div>
              <div className="mt-2 flex items-end justify-between gap-2">
                <div className="text-base font-semibold text-ink">${Number(p.amount).toFixed(2)}</div>
                <div className="text-xs text-slate">{p.date}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop table */}
        <div className="table-scroll hidden sm:block">
          <table className="data-table w-full text-left text-sm">
            <thead className="border-b border-line bg-slate-tint/60 text-slate">
              <tr>
                <th className="px-3 py-3 font-medium sm:px-4">ID</th>
                <th className="px-3 py-3 font-medium sm:px-4">Customer</th>
                <th className="px-3 py-3 font-medium sm:px-4">Order</th>
                <th className="px-3 py-3 font-medium sm:px-4">Amount</th>
                <th className="px-3 py-3 font-medium sm:px-4">Status</th>
                <th className="px-3 py-3 font-medium sm:px-4">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {pays.map((p) => (
                <tr key={p.id}>
                  <td className="px-3 py-3 font-medium sm:px-4">{p.id}</td>
                  <td className="px-3 py-3 sm:px-4">{name(p.customerId)}</td>
                  <td className="px-3 py-3 text-slate sm:px-4">{p.orderId}</td>
                  <td className="px-3 py-3 sm:px-4">${Number(p.amount).toFixed(2)}</td>
                  <td className="px-3 py-3 sm:px-4">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                        p.status === "paid" ? "bg-green-50 text-green-800" : "bg-amber-50 text-amber-800"
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-slate sm:px-4">{p.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {pays.length === 0 && (
            <p className="py-10 text-center text-sm text-slate">No payments yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
