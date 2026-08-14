import { useMemo, useState } from "react";
import { sortByDateDesc } from "../../../lib/dates";
import Button from "../../ui/Button";

function Stars({ value = 0, onChange, readOnly = false }) {
  const v = Number(value) || 0;
  return (
    <div className="flex gap-1" role={readOnly ? "img" : "group"} aria-label={`${v} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          disabled={readOnly}
          onClick={() => onChange?.(n)}
          className={`text-lg leading-none ${n <= v ? "text-amber-500" : "text-slate-300"} ${
            readOnly ? "cursor-default" : "cursor-pointer hover:scale-110"
          }`}
          aria-label={`${n} star${n > 1 ? "s" : ""}`}
        >
          ★
        </button>
      ))}
    </div>
  );
}

export default function WriterReviews({
  reviews = [],
  orders = [],
  customers = [],
  onUpdate,
  onDelete,
}) {
  const [edit, setEdit] = useState(null);
  const [form, setForm] = useState({ rating: 5, comment: "" });

  const list = useMemo(() => {
    const arr = Array.isArray(reviews) ? reviews : [];
    return [...arr].sort((a, b) =>
      sortByDateDesc(a, b, "createdAt")
    );
  }, [reviews]);

  const orderList = Array.isArray(orders) ? orders : [];
  const customerList = Array.isArray(customers) ? customers : [];

  const orderTitle = (id) => orderList.find((o) => o.id === id)?.title || id || "Order";
  const customerName = (id) => customerList.find((c) => c.id === id)?.name || id || "Customer";

  const avg =
    list.length > 0
      ? (list.reduce((s, r) => s + (Number(r.rating) || 0), 0) / list.length).toFixed(1)
      : null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-semibold text-ink sm:text-2xl">Ratings & reviews</h2>
          <p className="text-sm text-slate">
            Customer feedback on delivered orders. Edit or remove reviews as needed.
          </p>
        </div>
        {avg != null && (
          <div className="rounded-xl border border-line bg-white px-4 py-2 text-sm">
            <span className="text-slate">Average</span>{" "}
            <strong className="text-ink">{avg}</strong>
            <span className="text-amber-500"> ★</span>
            <span className="text-slate"> · {list.length} review{list.length === 1 ? "" : "s"}</span>
          </div>
        )}
      </div>

      {list.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-white p-8 text-center">
          <p className="text-sm text-slate">
            No reviews yet. When a customer rates a delivered order, it will appear here.
          </p>
          <p className="mt-2 text-xs text-slate">
            Tip: open a delivered order on the client desk and submit a star rating to test this page.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {list.map((r) => (
            <div key={r.id || r.orderId} className="rounded-2xl border border-line bg-white p-4 sm:p-5">
              {edit === r.id ? (
                <form
                  className="space-y-3"
                  onSubmit={(e) => {
                    e.preventDefault();
                    onUpdate?.(r.id, { rating: form.rating, comment: form.comment });
                    setEdit(null);
                  }}
                >
                  <Stars value={form.rating} onChange={(n) => setForm({ ...form, rating: n })} />
                  <textarea
                    rows={3}
                    value={form.comment}
                    onChange={(e) => setForm({ ...form, comment: e.target.value })}
                    className="w-full rounded-[10px] border border-line px-3.5 py-2.5 outline-none focus:border-blue"
                  />
                  <div className="flex gap-2">
                    <Button type="submit">Save</Button>
                    <Button type="button" variant="ghost" onClick={() => setEdit(null)}>
                      Cancel
                    </Button>
                  </div>
                </form>
              ) : (
                <>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="font-medium text-ink">{orderTitle(r.orderId)}</div>
                      <div className="text-sm text-slate">
                        {customerName(r.customerId)}
                        {r.createdAt ? ` · ${String(r.createdAt).slice(0, 10)}` : ""}
                      </div>
                    </div>
                    <Stars value={r.rating} readOnly />
                  </div>
                  {r.comment ? (
                    <p className="mt-2 text-sm text-ink-soft whitespace-pre-wrap">{r.comment}</p>
                  ) : (
                    <p className="mt-2 text-sm text-slate italic">No written comment</p>
                  )}
                  <div className="mt-3 flex gap-3">
                    <button
                      type="button"
                      className="text-sm font-medium text-blue hover:underline"
                      onClick={() => {
                        setEdit(r.id);
                        setForm({ rating: Number(r.rating) || 5, comment: r.comment || "" });
                      }}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="text-sm font-medium text-danger hover:underline"
                      onClick={() => {
                        if (window.confirm("Delete this review?")) onDelete?.(r.id);
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export { Stars };
