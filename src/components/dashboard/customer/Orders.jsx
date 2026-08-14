import { useState, useEffect, useMemo } from "react";
import { sortByDateDesc } from "../../../lib/dates";
import Button from "../../ui/Button";
import StatusPill from "../shared/StatusPill";
import OrderForm from "../shared/OrderForm";
import ClientOrderWizard from "../../order/ClientOrderWizard";
import DocumentPanel from "../shared/DocumentPanel";
import OrderDetail from "../shared/OrderDetail";

export default function CustomerOrders({ orders, onCreate, onUpdate, onDelete, onMessage, onRevision, forceCreate = false, documents = [], onUploadDoc, onDeleteDoc, messages = [], onSendMessage, reviews = [], onSaveReview, onDeleteReview, customer = null, writerProfile = null }) {
  const [mode, setMode] = useState(forceCreate ? "create" : "list");
  const [detailId, setDetailId] = useState(null);
  const [edit, setEdit] = useState(null);
  const [orderQuery, setOrderQuery] = useState("");
  useEffect(() => { if (forceCreate) setMode("create"); }, [forceCreate]);

  const sorted = useMemo(
    () => [...(Array.isArray(orders) ? orders : [])].sort((a, b) => sortByDateDesc(a, b, "createdAt")),
    [orders]
  );

  const filtered = useMemo(() => {
    const q = orderQuery.trim().toLowerCase();
    if (!q) return sorted;
    return sorted.filter((o) => {
      const hay = [o.id, o.title, o.type, o.status]
        .map((x) => String(x || "").toLowerCase())
        .join(" ");
      return hay.includes(q);
    });
  }, [sorted, orderQuery]);

  if (detailId) {
    const order = orders.find((o) => o.id === detailId);
    if (order) {
      return (
        <OrderDetail
          order={order}
          messages={messages}
          documents={documents}
          reviews={reviews}
          role="customer"
          customer={customer}
          writerProfile={writerProfile}
          onBack={() => setDetailId(null)}
          onSendMessage={onSendMessage}
          onUploadDoc={onUploadDoc}
          onDeleteDoc={onDeleteDoc}
          onRequestRevision={onRevision}
          onSaveReview={onSaveReview}
          onDeleteReview={onDeleteReview}
        />
      );
    }
  }

  if (mode === "create") {
    return (
      <div className="space-y-4">
        <h2 className="font-display text-xl font-semibold text-ink sm:text-2xl">New order</h2>
        <p className="text-sm text-slate">Details → review → secure checkout. No email needed — you&apos;re already signed in.</p>
        <ClientOrderWizard
          mode="customer"
          onCancel={() => { setMode("list"); setEdit(null); }}
          onComplete={async (data) => {
            await onCreate(data);
            setMode("list");
            setEdit(null);
          }}
        />
      </div>
    );
  }

  if (mode === "edit") {
    return (
      <div className="space-y-4">
        <h2 className="font-display text-xl font-semibold text-ink">Edit order</h2>
        <OrderForm
          uploadRole="customer"
          initial={edit}
          onCancel={() => { setMode("list"); setEdit(null); }}
          onSubmit={(data) => {
            if (edit?.id) onUpdate(edit.id, data);
            setMode("list");
            setEdit(null);
          }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-semibold text-ink sm:text-2xl">My orders</h2>
          <p className="text-sm text-slate">Create, update briefs, or request revisions</p>
        </div>
        <Button size="sm" onClick={() => setMode("create")} className="w-full sm:w-auto">+ New order</Button>
      </div>
      <div className="max-w-md">
        <label className="sr-only" htmlFor="customer-order-search">Search orders</label>
        <input
          id="customer-order-search"
          type="search"
          value={orderQuery}
          onChange={(e) => setOrderQuery(e.target.value)}
          placeholder="Search by order number or title…"
          className="w-full rounded-[10px] border border-line bg-white px-3.5 py-2.5 text-sm outline-none focus:border-blue"
        />
      </div>
      <div className="space-y-3">
        {filtered.map((o) => (
          <div key={o.id} className="rounded-2xl border border-line bg-white p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="font-semibold text-ink">{o.title}</div>
                <div className="mt-1 text-xs text-slate sm:text-sm">
                  {o.id} · {o.type} · {o.words || o.pages * 250} words · Due {o.deadline}{o.timezone ? ` (${o.timezone})` : ""}
                </div>
              </div>
              <div className="text-right">
                <StatusPill status={o.status} />
                <div className="mt-1 text-sm font-semibold">${Number(o.price).toFixed(2)}</div>
              </div>
            </div>
            <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              <Button size="sm" className="w-full sm:w-auto" onClick={() => setDetailId(o.id)}>Open order</Button>
              {["assigned", "drafting"].includes(o.status) && (
                <Button size="sm" variant="outline" className="w-full sm:w-auto" onClick={() => { setEdit(o); setMode("edit"); }}>Edit brief</Button>
              )}
              <Button size="sm" variant="outline" className="w-full sm:w-auto" onClick={() => onMessage(o.id)}>Messages</Button>
              {["review", "delivered"].includes(o.status) && (
                <Button size="sm" variant="outline" className="w-full sm:w-auto" onClick={() => onRevision(o.id)}>Request revision</Button>
              )}
              {["assigned"].includes(o.status) && (
                <Button size="sm" variant="danger" className="w-full sm:w-auto" onClick={() => { if (window.confirm("Cancel this order?")) onDelete(o.id); }}>Cancel</Button>
              )}
            </div>
            <DocumentPanel
              orderId={o.id}
              documents={documents}
              role="customer"
              onUpload={onUploadDoc}
              onDelete={onDeleteDoc}
            />
          </div>
        ))}
        {filtered.length === 0 && sorted.length > 0 && (
          <div className="rounded-2xl border border-line bg-white px-6 py-10 text-center text-sm text-slate">No orders match your search.</div>
        )}
        {sorted.length === 0 && (
          <div className="rounded-2xl border border-dashed border-line bg-white px-6 py-12 text-center">
            <p className="font-display text-lg font-semibold text-ink">No orders yet</p>
            <p className="mt-2 text-sm text-slate">Start with a short brief — we’ll match a writer and track every stage here.</p>
            <Button size="sm" className="mt-5" onClick={() => setMode("create")}>+ Create your first order</Button>
          </div>
        )}
      </div>
    </div>
  );
}
