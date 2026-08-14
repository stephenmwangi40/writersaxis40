import { useState, useEffect, useMemo } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import Button from "../components/ui/Button";
import Logo from "../components/ui/Logo";
import { useApp } from "../context/AppContext";

/**
 * Handles Firebase password-reset action links:
 * /reset-password?mode=resetPassword&oobCode=...&email=...
 * (also accepts continueUrl-style query from Firebase Auth emails)
 */
export default function ResetPassword() {
  const { confirmPasswordResetCode } = useApp();
  const [params] = useSearchParams();
  const navigate = useNavigate();

  const oobCode = params.get("oobCode") || params.get("oobcode") || "";
  const mode = params.get("mode") || "resetPassword";
  const emailFromQuery = params.get("email") || params.get("continueUrl") || "";

  const emailDisplay = useMemo(() => {
    try {
      if (emailFromQuery.includes("@")) return emailFromQuery;
      const u = new URL(emailFromQuery);
      return u.searchParams.get("email") || "";
    } catch {
      return emailFromQuery.includes("@") ? emailFromQuery : "";
    }
  }, [emailFromQuery]);

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (mode && mode !== "resetPassword" && mode !== "reset") {
      setError("This link is not a password reset link.");
    }
    if (!oobCode) {
      setError("Missing or invalid reset code. Request a new link from Forgot password.");
    }
  }, [mode, oobCode]);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!oobCode) {
      setError("Missing reset code. Open the link from your email again.");
      return;
    }
    if (password.length < 6) {
      setError("New password must be at least 6 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      const res = await confirmPasswordResetCode(oobCode, password);
      if (!res?.ok) {
        setError(res?.error || "Could not reset password. The link may have expired.");
      } else {
        setDone(true);
        setTimeout(() => navigate("/login"), 2500);
      }
    } catch (err) {
      setError(err.message || "Could not reset password.");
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
          <h1 className="font-display text-2xl font-semibold text-ink">Reset your password</h1>
          {emailDisplay ? (
            <p className="mt-1 text-sm text-slate">
              for <strong className="text-ink">{emailDisplay}</strong>
            </p>
          ) : (
            <p className="mt-1 text-sm text-slate">Choose a new password for your account.</p>
          )}

          {done ? (
            <div className="mt-6 space-y-3">
              <div className="rounded-lg bg-green-50 px-4 py-3 text-sm text-success">
                Password updated. You can log in with your new password.
              </div>
              <Button className="w-full" onClick={() => navigate("/login")}>
                Go to login
              </Button>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="mt-6 space-y-4">
              {error && <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-danger">{error}</div>}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-ink">New password</label>
                <div className="relative">
                  <input
                    type={show ? "text" : "password"}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-[10px] border border-line px-3.5 py-2.5 pr-20 text-[0.95rem] outline-none focus:border-blue focus:ring-2 focus:ring-blue/20"
                    placeholder="At least 6 characters"
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShow((s) => !s)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded px-2 py-1 text-xs font-medium text-slate hover:text-ink"
                  >
                    {show ? "Hide" : "Show"}
                  </button>
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-ink">Confirm password</label>
                <input
                  type={show ? "text" : "password"}
                  required
                  minLength={6}
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  className="w-full rounded-[10px] border border-line px-3.5 py-2.5 text-[0.95rem] outline-none focus:border-blue focus:ring-2 focus:ring-blue/20"
                  placeholder="Repeat new password"
                  autoComplete="new-password"
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading || !oobCode}>
                {loading ? "Saving…" : "Set new password"}
              </Button>
            </form>
          )}

          <p className="mt-5 text-center text-sm text-slate">
            <Link to="/login" className="font-medium text-blue hover:underline">
              Back to login
            </Link>
            {" · "}
            <Link to="/forgot-password" className="font-medium text-blue hover:underline">
              Request a new link
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
