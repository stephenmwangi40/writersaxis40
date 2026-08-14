import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const STORAGE_KEY = "inkwell_cookie_consent_v1";

export function getCookieConsent() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export default function CookieConsent() {
  const [visible, setVisible] = useState(false);
  const [showPrefs, setShowPrefs] = useState(false);
  const [analytics, setAnalytics] = useState(true);
  const [marketing, setMarketing] = useState(false);

  useEffect(() => {
    const existing = getCookieConsent();
    if (!existing) {
      const t = setTimeout(() => setVisible(true), 500);
      return () => clearTimeout(t);
    }
  }, []);

  const save = (payload) => {
    const record = { ...payload, at: new Date().toISOString() };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
    } catch {
      /* ignore quota */
    }
    setVisible(false);
    try {
      window.dispatchEvent(new CustomEvent("inkwell:cookie-consent", { detail: record }));
    } catch {
      /* ignore */
    }
  };

  const acceptAll = () =>
    save({ necessary: true, analytics: true, marketing: true, choice: "all" });
  const rejectNonEssential = () =>
    save({ necessary: true, analytics: false, marketing: false, choice: "necessary" });
  const savePrefs = () =>
    save({
      necessary: true,
      analytics: !!analytics,
      marketing: !!marketing,
      choice: "custom",
    });

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Cookie consent"
      className="fixed inset-x-0 bottom-0 z-[100] p-2 safe-bottom sm:p-4 pointer-events-none"
    >
      <div className="pointer-events-auto mx-auto w-full max-w-3xl max-h-[min(85vh,640px)] overflow-y-auto rounded-2xl border border-line bg-white p-3 shadow-xl sm:p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:gap-5">
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-semibold text-ink sm:text-base">We value your privacy</h2>
            <p className="mt-1 text-xs leading-relaxed text-slate sm:text-sm">
              We use necessary cookies to run the site and optional cookies for analytics and
              marketing. You can accept all, reject non-essential, or choose preferences. See our{" "}
              <Link to="/privacy" className="font-semibold text-blue hover:underline">
                Privacy Policy
              </Link>
              .
            </p>

            {showPrefs && (
              <div className="mt-3 space-y-2.5 rounded-xl border border-line bg-slate-tint/50 p-3 text-sm">
                <label className="flex items-start gap-2.5">
                  <input type="checkbox" checked disabled className="mt-1 shrink-0" />
                  <span className="min-w-0">
                    <strong className="text-ink">Necessary</strong>
                    <span className="mt-0.5 block text-xs text-slate">
                      Required for security, sessions, and basic functionality.
                    </span>
                  </span>
                </label>
                <label className="flex items-start gap-2.5">
                  <input
                    type="checkbox"
                    checked={analytics}
                    onChange={(e) => setAnalytics(e.target.checked)}
                    className="mt-1 shrink-0"
                  />
                  <span className="min-w-0">
                    <strong className="text-ink">Analytics</strong>
                    <span className="mt-0.5 block text-xs text-slate">
                      Helps us understand traffic and improve the product.
                    </span>
                  </span>
                </label>
                <label className="flex items-start gap-2.5">
                  <input
                    type="checkbox"
                    checked={marketing}
                    onChange={(e) => setMarketing(e.target.checked)}
                    className="mt-1 shrink-0"
                  />
                  <span className="min-w-0">
                    <strong className="text-ink">Marketing</strong>
                    <span className="mt-0.5 block text-xs text-slate">
                      Used for relevant offers and campaign measurement.
                    </span>
                  </span>
                </label>
              </div>
            )}
          </div>

          <div className="grid shrink-0 grid-cols-1 gap-2 xs:grid-cols-2 sm:grid-cols-1 sm:w-44 md:w-48">
            <button
              type="button"
              onClick={acceptAll}
              className="rounded-[10px] bg-blue px-3 py-2.5 text-sm font-semibold text-white hover:bg-blue-dark touch-manipulation"
            >
              Accept all
            </button>
            <button
              type="button"
              onClick={rejectNonEssential}
              className="rounded-[10px] border border-line bg-white px-3 py-2.5 text-sm font-semibold text-ink hover:bg-slate-tint touch-manipulation"
            >
              Reject non-essential
            </button>
            {showPrefs ? (
              <button
                type="button"
                onClick={savePrefs}
                className="rounded-[10px] border border-blue/30 bg-blue-tint/40 px-3 py-2.5 text-sm font-semibold text-blue-dark hover:bg-blue-tint touch-manipulation xs:col-span-2 sm:col-span-1"
              >
                Save preferences
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setShowPrefs(true)}
                className="py-1 text-center text-sm font-semibold text-blue hover:underline touch-manipulation xs:col-span-2 sm:col-span-1"
              >
                Customize
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
