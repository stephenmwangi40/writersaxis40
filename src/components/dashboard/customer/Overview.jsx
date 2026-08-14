import Button from "../../ui/Button";
import StatusPill from "../shared/StatusPill";
import { OrderStatusChart } from "../Charts";
import UserAvatar from "../../ui/UserAvatar";
import PresenceDot from "../../ui/PresenceDot";

export default function CustomerOverview({
  orders = [],
  payments = [],
  messages = [],
  onNew,
  onOrders,
  writerProfile = null,
  staffOnline = false,
}) {
  const list = Array.isArray(orders) ? orders : [];
  const pays = Array.isArray(payments) ? payments : [];
  const msgs = Array.isArray(messages) ? messages : [];
  const active = list.filter((o) => !["delivered", "cancelled"].includes(o.status));
  const delivered = list.filter((o) => o.status === "delivered").length;
  const awaitingPay = pays.filter((p) => p.status === "pending" || p.status === "checkout_started").length;
  const inReview = list.filter((o) => ["review", "revision"].includes(o.status)).length;

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-semibold text-ink sm:text-2xl">Your workspace</h2>
          <p className="text-sm text-slate">Track active work and start a new brief anytime.</p>
        </div>
        <Button size="sm" onClick={onNew} className="w-full sm:w-auto">
          + New order
        </Button>
      </div>

      {writerProfile && (
        <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex min-w-0 items-center gap-3">
            <UserAvatar user={writerProfile} size="lg" />
            <div className="min-w-0">
              <div className="text-xs font-medium uppercase tracking-wide text-slate">Your writer</div>
              <div className="truncate font-semibold text-ink">
                {writerProfile.name || writerProfile.username || "Writers Axis Writer"}
              </div>
              <div className="mt-1">
                <PresenceDot online={staffOnline} />
              </div>
            </div>
          </div>
          <p className="text-xs leading-relaxed text-slate sm:max-w-xs sm:text-right">
            Your dedicated desk for briefs, files, and revisions. Average response is under a minute when online.
          </p>
        </div>
      )}

      <div className="stat-grid grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { l: "Active orders", v: active.length },
          { l: "Delivered", v: delivered },
          { l: "Needs your action", v: inReview + awaitingPay },
          { l: "Messages", v: msgs.length },
        ].map((s) => (
          <div key={s.l} className="rounded-2xl border border-line bg-white p-4 sm:p-5">
            <div className="text-xs text-slate">{s.l}</div>
            <div className="mt-1 font-display text-2xl font-semibold text-ink">{s.v}</div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-line bg-white p-4 sm:p-5">
          <h3 className="mb-3 font-semibold text-ink">Orders by status</h3>
          <OrderStatusChart orders={list} />
        </div>
        <div className="rounded-2xl border border-line bg-white p-4 sm:p-5">
          <h3 className="mb-2 font-semibold text-ink">Workspace tips</h3>
          <ul className="space-y-2 text-sm text-slate">
            <li>• Track every brief under <strong className="text-ink">Orders</strong>.</li>
            <li>• Message your writer from any open order.</li>
            <li>• Upload files and request revisions when a draft is ready.</li>
            <li>• Update your avatar and password in <strong className="text-ink">Profile</strong>.</li>
          </ul>
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-white">
        <div className="flex items-center justify-between border-b border-line px-4 py-3.5 sm:px-5">
          <h3 className="font-semibold text-ink">Your active orders</h3>
          <button type="button" className="text-sm font-medium text-blue hover:underline" onClick={onOrders}>
            View all
          </button>
        </div>
        <div className="divide-y divide-line">
          {active.slice(0, 5).map((o) => (
            <div key={o.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-5">
              <div className="min-w-0">
                <div className="truncate font-medium text-ink">{o.title}</div>
                <div className="text-xs text-slate">
                  {o.id} · {o.type}
                </div>
              </div>
              <StatusPill status={o.status} />
            </div>
          ))}
          {active.length === 0 && (
            <p className="px-4 py-6 text-center text-sm text-slate sm:px-5">
              No active orders.{" "}
              <button type="button" className="font-semibold text-blue hover:underline" onClick={onNew}>
                Start a new brief
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
