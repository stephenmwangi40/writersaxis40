import { useState } from "react";
import { Link } from "react-router-dom";
import Button from "../components/ui/Button";
import Logo from "../components/ui/Logo";
import { useApp } from "../context/AppContext";

export default function ForgotPassword() {
  const { resetPassword } = useApp();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await resetPassword(email);
      if (res?.ok === false && res?.error) {
        setError(res.error);
      } else {
        setSent(true);
      }
    } catch (err) {
      setError(err?.message || "Could not send reset email. Try again in a moment.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-tint">
      <div className="container-app flex flex-1 flex-col items-center justify-center py-12">
        <Link to="/" className="mb-8 no-underline">
          <Logo size={40} showWordmark wordmarkClass="text-xl" />
        </Link>
        <div className="w-full auth-card max-w-md rounded-2xl border border-line bg-white p-6 shadow-md sm:p-8">
          <h1 className="font-display text-2xl font-semibold text-ink">Reset password</h1>
          <p className="mt-1 text-sm text-slate">We will email a reset link if that address is registered.</p>
          {sent ? (
            <div className="mt-6 space-y-3">
              <div className="rounded-lg bg-green-50 px-4 py-3 text-sm text-success">
                If an account exists for <strong>{email}</strong>, a reset link has been sent.
                Check your inbox and <strong>spam / promotions</strong> folders.
              </div>
              <p className="text-xs text-slate">
                The email is from Firebase (often noreply@…firebaseapp.com
                or your project sender). Subject is usually &quot;Reset your password&quot;.
              </p>
              <Button type="button" variant="outline" className="w-full" onClick={() => setSent(false)}>
                Send again
              </Button>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="mt-6 space-y-4">
              {error && <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-danger">{error}</div>}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-ink">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-[10px] border border-line px-3.5 py-2.5 text-[0.95rem] outline-none focus:border-blue focus:ring-2 focus:ring-blue/20"
                  placeholder="you@company.com"
                  autoComplete="email"
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Sending…" : "Send reset link"}
              </Button>
            </form>
          )}
          <p className="mt-5 text-center text-sm text-slate">
            <Link to="/login" className="font-medium text-blue hover:underline">
              Back to login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
