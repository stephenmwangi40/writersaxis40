import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import Button from "../components/ui/Button";
import Logo from "../components/ui/Logo";
import { useApp, ADMIN_EMAIL } from "../context/AppContext";

export default function WriterLogin() {
  const { loginWriter, verifyWriter2FA, resendWriter2FA, mfaPending, mfaVerified, isWriterLoggedIn } = useApp();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState("password"); // password | otp
  const [otpMeta, setOtpMeta] = useState({ email: "", emailed: false, devCode: undefined });

  useEffect(() => {
    if (isWriterLoggedIn && mfaVerified) {
      navigate("/writer");
      return;
    }
    if (mfaPending?.uid) {
      setStep("otp");
      setOtpMeta({
        email: mfaPending.email || ADMIN_EMAIL,
        emailed: !mfaPending.devCode,
        devCode: mfaPending.devCode,
      });
    }
  }, [mfaPending, mfaVerified, isWriterLoggedIn, navigate]);

  const onPasswordSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await loginWriter(username, password);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      if (res.needs2FA) {
        setOtpMeta({
          email: res.email || ADMIN_EMAIL,
          emailed: !!res.emailed,
          devCode: res.devCode,
        });
        setStep("otp");
        setCode("");
      } else {
        navigate("/writer");
      }
    } catch (err) {
      setError(err.message || "Login failed.");
    } finally {
      setLoading(false);
    }
  };

  const onOtpSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await verifyWriter2FA(code.trim());
      if (!res.ok) {
        setError(res.error || "Invalid code.");
        return;
      }
      navigate("/writer");
    } catch (err) {
      setError(err.message || "Verification failed.");
    } finally {
      setLoading(false);
    }
  };

  const onResend = async () => {
    setError("");
    setLoading(true);
    try {
      const res = await resendWriter2FA();
      if (!res.ok) setError(res.error);
      else {
        setOtpMeta((m) => ({
          ...m,
          emailed: !!res.emailed,
          devCode: res.devCode,
        }));
      }
    } catch (err) {
      setError(err.message || "Could not resend code.");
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
          {step === "password" ? (
            <>
              <h1 className="font-display text-2xl font-semibold text-ink">Writer login</h1>
              <p className="mt-1 text-sm text-slate">Access your desk, orders, and earnings.</p>
              <form onSubmit={onPasswordSubmit} className="mt-6 space-y-4">
                {error && <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-danger">{error}</div>}
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-ink">Username or email</label>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full rounded-[10px] border border-line px-3.5 py-2.5 text-[0.95rem] outline-none focus:border-blue focus:ring-2 focus:ring-blue/20"
                    placeholder="admin or email"
                    autoComplete="username"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-ink">Password</label>
                  <div className="relative">
                    <input
                      type={show ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full rounded-[10px] border border-line px-3.5 py-2.5 pr-16 text-[0.95rem] outline-none focus:border-blue focus:ring-2 focus:ring-blue/20"
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShow(!show)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-medium text-slate hover:text-blue"
                    >
                      {show ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>
                <div className="flex justify-end">
                  <Link to="/writer-forgot-password" className="text-sm text-blue hover:underline">
                    Forgot password?
                  </Link>
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? "Checking…" : "Continue"}
                </Button>
              </form>
            </>
          ) : (
            <>
              <h1 className="font-display text-2xl font-semibold text-ink">Two-factor verification</h1>
              <p className="mt-1 text-sm text-slate">
                Enter the 6-digit code sent to{" "}
                <strong className="text-ink">{otpMeta.email}</strong>.
              </p>
              <form onSubmit={onOtpSubmit} className="mt-6 space-y-4">
                {error && <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-danger">{error}</div>}
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-ink">Verification code</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]{6}"
                    maxLength={6}
                    required
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    className="w-full rounded-[10px] border border-line px-3.5 py-2.5 text-center text-2xl tracking-[0.4em] font-semibold outline-none focus:border-blue focus:ring-2 focus:ring-blue/20"
                    placeholder="••••••"
                    autoComplete="one-time-code"
                    autoFocus
                  />
                </div>
                <Button type="submit" className="w-full" disabled={loading || code.length !== 6}>
                  {loading ? "Verifying…" : "Verify and enter desk"}
                </Button>
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <button type="button" className="font-medium text-blue hover:underline" onClick={onResend} disabled={loading}>
                    Resend code
                  </button>
                  <button
                    type="button"
                    className="font-medium text-slate hover:text-ink"
                    onClick={() => {
                      setStep("password");
                      setError("");
                      setCode("");
                    }}
                  >
                    ← Back
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
