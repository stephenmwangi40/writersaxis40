import { useState } from "react";
import Button from "../../ui/Button";
import CreditCard from "../shared/CreditCard";
import { PaymentIconRow, VisaIcon, MastercardIcon } from "../shared/PaymentIcons";

export default function CustomerPayments({ payments, methods, customer, onAddMethod, onRemoveMethod }) {
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ brand: "Visa", last4: "", exp: "", name: customer?.name || "" });
  const defaultMethod = methods.find((m) => m.default) || methods[0];
  const list = Array.isArray(payments) ? payments : [];
  const methodList = Array.isArray(methods) ? methods : [];

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-xl font-semibold text-ink sm:text-2xl">Payments</h2>
        <p className="mt-1 text-sm text-slate">Manage methods and review invoices. Secure escrow until you approve.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-5">
        {/* Invoice history */}
        <div className="min-w-0 rounded-2xl border border-line bg-white p-4 sm:p-5">
          <h3 className="mb-3 font-semibold text-ink sm:mb-4">Invoice history</h3>

          {/* Mobile: stacked cards */}
          <div className="space-y-2.5 sm:hidden">
            {list.length === 0 && (
              <p className="py-6 text-center text-sm text-slate">No invoices yet.</p>
            )}
            {list.map((p) => (
              <div key={p.id} className="rounded-xl border border-line bg-slate-tint/30 p-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-ink">{p.id}</div>
                    <div className="mt-0.5 text-xs text-slate">Order {p.orderId}</div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[0.7rem] font-semibold ${
                      p.status === "paid" ? "bg-green-50 text-green-800" : "bg-amber-50 text-amber-800"
                    }`}
                  >
                    {p.status}
                  </span>
                </div>
                <div className="mt-2 text-base font-semibold text-ink">${Number(p.amount).toFixed(2)}</div>
              </div>
            ))}
          </div>

          {/* Desktop / tablet: table */}
          <div className="table-scroll hidden sm:block">
            <table className="data-table w-full text-left text-sm">
              <thead className="border-b border-line text-slate">
                <tr>
                  <th className="py-2 font-medium">Invoice</th>
                  <th className="py-2 font-medium">Order</th>
                  <th className="py-2 font-medium">Amount</th>
                  <th className="py-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {list.map((p) => (
                  <tr key={p.id}>
                    <td className="py-2.5 font-medium">{p.id}</td>
                    <td className="py-2.5 text-slate">{p.orderId}</td>
                    <td className="py-2.5">${Number(p.amount).toFixed(2)}</td>
                    <td className="py-2.5">
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                          p.status === "paid" ? "bg-green-50 text-green-800" : "bg-amber-50 text-amber-800"
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {list.length === 0 && (
              <p className="py-8 text-center text-sm text-slate">No invoices yet.</p>
            )}
          </div>

          <p className="secure-badge mt-4 text-xs sm:text-sm">🔒 Card charged at brief; released to writer after approval</p>
        </div>

        {/* Payment methods */}
        <div className="min-w-0 rounded-2xl border border-line bg-white p-4 sm:p-5">
          <h3 className="mb-3 font-semibold text-ink sm:mb-4">Payment methods</h3>

          {defaultMethod && (
            <div className="w-full max-w-full">
              <CreditCard
                last4={defaultMethod.last4}
                name={defaultMethod.name}
                exp={defaultMethod.exp}
                brand={defaultMethod.brand}
              />
            </div>
          )}

          <div className="mt-4 space-y-2">
            {methodList.map((m) => (
              <div key={m.id} className={`pay-method-card ${m.default ? "default" : ""}`}>
                {m.brand === "Mastercard" ? (
                  <MastercardIcon className="h-6 w-10 shrink-0" />
                ) : (
                  <VisaIcon className="h-6 w-10 shrink-0" />
                )}
                <div className="min-w-0 flex-1">
                  <strong className="block truncate text-sm">
                    {m.brand} •••• {m.last4}
                  </strong>
                  <span className="text-xs text-slate">
                    {m.default ? "Default · " : ""}Expires {m.exp}
                  </span>
                </div>
                {!m.default && (
                  <Button size="sm" variant="ghost" className="shrink-0" onClick={() => onRemoveMethod(m.id)}>
                    Remove
                  </Button>
                )}
              </div>
            ))}
            {methodList.length === 0 && (
              <p className="py-4 text-center text-sm text-slate">No cards saved yet.</p>
            )}
          </div>

          {!showAdd ? (
            <Button variant="outline" className="mt-4 w-full" onClick={() => setShowAdd(true)}>
              + Add payment method
            </Button>
          ) : (
            <form
              className="mt-4 space-y-3 rounded-xl border border-line p-3.5 sm:p-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (form.last4.length < 4) return;
                onAddMethod({ ...form, last4: form.last4.slice(-4) });
                setShowAdd(false);
                setForm({ brand: "Visa", last4: "", exp: "", name: customer?.name || "" });
              }}
            >
              <select
                value={form.brand}
                onChange={(e) => setForm({ ...form, brand: e.target.value })}
                className="w-full rounded-[10px] border border-line px-3 py-2.5 text-sm outline-none focus:border-blue"
              >
                <option>Visa</option>
                <option>Mastercard</option>
              </select>
              <input
                required
                placeholder="Card number (last 4 used)"
                value={form.last4}
                onChange={(e) => setForm({ ...form, last4: e.target.value.replace(/\D/g, "").slice(0, 16) })}
                className="w-full rounded-[10px] border border-line px-3 py-2.5 text-sm outline-none focus:border-blue"
                inputMode="numeric"
              />
              <div className="grid grid-cols-1 gap-2 xs:grid-cols-2 sm:grid-cols-2">
                <input
                  required
                  placeholder="MM/YY"
                  value={form.exp}
                  onChange={(e) => setForm({ ...form, exp: e.target.value })}
                  className="w-full rounded-[10px] border border-line px-3 py-2.5 text-sm outline-none focus:border-blue"
                />
                <input
                  required
                  placeholder="Name on card"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-[10px] border border-line px-3 py-2.5 text-sm outline-none focus:border-blue"
                />
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Button type="submit" size="sm" className="w-full sm:w-auto">
                  Save card
                </Button>
                <Button type="button" size="sm" variant="ghost" className="w-full sm:w-auto" onClick={() => setShowAdd(false)}>
                  Cancel
                </Button>
              </div>
              <p className="text-xs text-slate">Demo only — no real charges. We also accept:</p>
              <PaymentIconRow />
            </form>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate">
            <span>We also accept</span>
            <PaymentIconRow />
          </div>
        </div>
      </div>
    </div>
  );
}
