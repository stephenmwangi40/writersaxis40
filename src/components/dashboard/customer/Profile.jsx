import { useState, useEffect } from "react";
import { formatDate } from "../../../lib/dates";
import { Link } from "react-router-dom";
import Button from "../../ui/Button";
import UserAvatar from "../../ui/UserAvatar";
import { CUSTOMER_AVATARS, DEFAULT_AVATAR_ID, avatarDataUri, avatarById } from "../../../lib/avatars";
import { useApp } from "../../../context/AppContext";

export default function CustomerProfile({ customer, onUpdate }) {
  const { changeCustomerPassword } = useApp();
  const [form, setForm] = useState({
    name: customer.name,
    email: customer.email,
    phone: customer.phone || "",
    company: customer.company || "",
    avatarId: customer.avatarId || DEFAULT_AVATAR_ID,
  });
  const [pass, setPass] = useState({ cur: "", next: "", confirm: "" });
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setForm({
      name: customer.name || "",
      email: customer.email || "",
      company: customer.company || "",
      avatarId: customer.avatarId || DEFAULT_AVATAR_ID,
    });
  }, [customer.id, customer.name, customer.email, customer.company, customer.avatarId]);

  const selected = avatarById(form.avatarId);
  const isGoogle = customer.provider === "google";

  return (
    <div className="mx-auto max-w-lg space-y-5">
      <div>
        <h2 className="font-display text-xl font-semibold text-ink sm:text-2xl">Profile</h2>
        <p className="text-sm text-slate">Update your details, avatar, and password.</p>
      </div>
      <form
        className="space-y-4 rounded-2xl border border-line bg-white p-5"
        onSubmit={(e) => {
          e.preventDefault();
          onUpdate({
            name: form.name,
            phone: form.phone || "",
            company: form.company,
            avatarId: form.avatarId,
            avatarColor: selected.color,
          });
          setMsg({ ok: true, text: "Profile saved. Your avatar is visible to you and your writer." });
        }}
      >
        <div className="flex items-center gap-3">
          <UserAvatar
            user={{ ...customer, avatarId: form.avatarId, avatarColor: selected.color }}
            size="lg"
          />
          <div>
            <div className="font-semibold text-ink">{form.name || customer.name}</div>
            <div className="text-xs text-slate">
              Member since {customer.joined ? formatDate(customer.joined) : "—"}
              {isGoogle ? " · Google account" : ""}
            </div>
          </div>
        </div>

        {/* Avatar chooser for everyone, including Google sign-in */}
        <div>
          <label className="mb-2 block text-sm font-medium">Choose avatar</label>
          <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-6">
            {CUSTOMER_AVATARS.map((a) => (
              <button
                key={a.id}
                type="button"
                title={a.label}
                onClick={() => setForm({ ...form, avatarId: a.id })}
                className={`relative flex flex-col items-center gap-1 rounded-xl p-1.5 transition ${
                  form.avatarId === a.id
                    ? "bg-blue-tint ring-2 ring-blue ring-offset-1"
                    : "hover:bg-slate-tint/80"
                }`}
              >
                <img src={avatarDataUri(a.id)} alt={a.label} className="h-11 w-11 rounded-full sm:h-12 sm:w-12" />
                <span className="max-w-full truncate text-[0.65rem] text-slate">{a.label}</span>
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-slate">
            Default is Sunny — pick any style. Your writer and admin will see this avatar
            {isGoogle ? " (instead of your Google photo)" : ""}.
          </p>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium">Name</label>
          <input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full rounded-[10px] border border-line px-3.5 py-2.5 outline-none focus:border-blue"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium">Phone</label>
          <input
            type="tel"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="+254 7XX XXX XXX"
            className="w-full rounded-[10px] border border-line px-3.5 py-2.5 outline-none focus:border-blue"
          />
          <p className="mt-1 text-xs text-slate">Visible to your writer for order follow-up.</p>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium">Email</label>
          <input
            type="email"
            value={form.email}
            disabled
            className="w-full rounded-[10px] border border-line bg-slate-tint/50 px-3.5 py-2.5 text-slate outline-none"
          />
          <p className="mt-1 text-xs text-slate">Email is tied to your login and cannot be changed here.</p>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium">Company</label>
          <input
            value={form.company}
            onChange={(e) => setForm({ ...form, company: e.target.value })}
            className="w-full rounded-[10px] border border-line px-3.5 py-2.5 outline-none focus:border-blue"
          />
        </div>
        <Button type="submit">Save profile</Button>
      </form>

      <form
        className="space-y-4 rounded-2xl border border-line bg-white p-5"
        onSubmit={async (e) => {
          e.preventDefault();
          setMsg(null);
          if (isGoogle) {
            setMsg({
              ok: false,
              text: "You signed in with Google. Manage your password in your Google account settings.",
            });
            return;
          }
          if (pass.next.length < 6) {
            setMsg({ ok: false, text: "New password must be at least 6 characters." });
            return;
          }
          if (pass.next !== pass.confirm) {
            setMsg({ ok: false, text: "New password and confirmation do not match." });
            return;
          }
          setBusy(true);
          try {
            const res = await changeCustomerPassword?.(pass.cur, pass.next);
            if (res?.ok) {
              setMsg({ ok: true, text: "Password updated successfully." });
              setPass({ cur: "", next: "", confirm: "" });
            } else {
              setMsg({ ok: false, text: res?.error || "Could not update password." });
            }
          } catch (err) {
            setMsg({ ok: false, text: err.message || "Could not update password." });
          } finally {
            setBusy(false);
          }
        }}
      >
        <h3 className="font-semibold text-ink">Password</h3>
        {isGoogle ? (
          <p className="text-sm text-slate">
            Google sign-in accounts use Google password management.
          </p>
        ) : (
          <>
            <input
              type="password"
              placeholder="Current password"
              value={pass.cur}
              onChange={(e) => setPass({ ...pass, cur: e.target.value })}
              className="w-full rounded-[10px] border border-line px-3.5 py-2.5 outline-none focus:border-blue"
              autoComplete="current-password"
              required
            />
            <input
              type="password"
              placeholder="New password (min 6 characters)"
              value={pass.next}
              onChange={(e) => setPass({ ...pass, next: e.target.value })}
              className="w-full rounded-[10px] border border-line px-3.5 py-2.5 outline-none focus:border-blue"
              autoComplete="new-password"
              required
            />
            <input
              type="password"
              placeholder="Confirm new password"
              value={pass.confirm}
              onChange={(e) => setPass({ ...pass, confirm: e.target.value })}
              className="w-full rounded-[10px] border border-line px-3.5 py-2.5 outline-none focus:border-blue"
              autoComplete="new-password"
              required
            />
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <Button type="submit" variant="outline" disabled={busy}>
                {busy ? "Updating…" : "Update password"}
              </Button>
              <Link to="/forgot-password" className="text-sm font-semibold text-blue hover:underline">
                Forgot password?
              </Link>
            </div>
          </>
        )}
      </form>
      {msg && (
        <div
          className={`rounded-lg px-3 py-2 text-sm ${
            msg.ok ? "bg-green-50 text-success" : "bg-red-50 text-danger"
          }`}
        >
          {msg.text}
        </div>
      )}
    </div>
  );
}
