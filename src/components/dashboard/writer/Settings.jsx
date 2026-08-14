import { useState, useEffect, useRef } from "react";
import Button from "../../ui/Button";
import { ADMIN_EMAIL } from "../../../context/AppContext";
import {
  isNotificationSoundEnabled,
  setNotificationSoundEnabled,
  playNotificationSound,
} from "../../../lib/notificationSound";
import { compressImageFile, withTimeout } from "../../../lib/db";

export default function WriterSettings({
  writerAuth,
  onSaveAuth,
  onResetDemo,
  profile,
  onToggleMfa,
  pricing = { wordRate: 0.04, wordsPerPage: 275, academicLevels: [] },
  onSavePricing,
  presenceMode = "auto",
  onSetPresenceMode,
  onSavePhoto,
  onSaveProfile,
  publicWriter = null,
}) {
  const [username, setUsername] = useState(writerAuth?.username || "admin");
  const [displayName, setDisplayName] = useState(
    publicWriter?.name || profile?.name || profile?.displayName || writerAuth?.username || "Admin Writer"
  );
  const [pwSpecialty, setPwSpecialty] = useState(publicWriter?.specialty || "Lead Writing Specialist");
  const [pwBio, setPwBio] = useState(
    publicWriter?.bio ||
      "Top writer on the Writers Axis desk. Handles complex briefs across research, academic, and business writing with clear structure, original analysis, and reliable deadlines."
  );
  const [pwLocation, setPwLocation] = useState(publicWriter?.location || "Remote · Worldwide");
  const [pwLanguages, setPwLanguages] = useState(publicWriter?.languages || "English");
  const [pwExperience, setPwExperience] = useState(publicWriter?.experience || "10+ years");
  const [pwRating, setPwRating] = useState(String(publicWriter?.rating ?? "4.9"));
  const [pwOrders, setPwOrders] = useState(String(publicWriter?.orders ?? "500"));
  const [pwTitle, setPwTitle] = useState(publicWriter?.title || "Desk lead · Top writer");
  const [pwBusy, setPwBusy] = useState(false);

  const [curPass, setCurPass] = useState("");
  const [newPass, setNewPass] = useState("");
  const [secret, setSecret] = useState(writerAuth?.secret || "");
  const [msg, setMsg] = useState(null);
  const [mfaOn, setMfaOn] = useState(profile?.mfaEnabled !== false);
  const [soundOn, setSoundOn] = useState(() => isNotificationSoundEnabled());
  const [presence, setPresenceLocal] = useState(presenceMode || "auto");
  const [wordsPerPage, setWordsPerPage] = useState(String(pricing?.wordsPerPage ?? 275));
  const defaultLevels = [
    { id: "high-school", label: "High School", rate: 0.025 },
    { id: "college", label: "College", rate: 0.03 },
    { id: "undergraduate", label: "Undergraduate", rate: 0.04 },
    { id: "master", label: "Master", rate: 0.06 },
    { id: "phd", label: "Ph.D.", rate: 0.08 },
  ];
  const [levels, setLevels] = useState(() => {
    const src =
      Array.isArray(pricing?.academicLevels) && pricing.academicLevels.length
        ? pricing.academicLevels
        : defaultLevels;
    return src.map((l) => ({
      id: l.id,
      label: l.label,
      rate: String(l.rate ?? 0.04),
    }));
  });
  const [photoPreview, setPhotoPreview] = useState(profile?.photoURL || "");
  const [photoBusy, setPhotoBusy] = useState(false);
  // Prevent a stale empty profile snapshot from wiping a photo we just set
  const localPhotoLock = useRef(false);

  // Keep preview in sync when profile photo updates from Firestore / parent
  useEffect(() => {
    const next = profile?.photoURL || "";
    if (localPhotoLock.current) {
      // Unlock once Firestore (or parent) reflects our saved URL
      if (next && next === photoPreview) localPhotoLock.current = false;
      // Do not clear a non-empty local preview with an empty remote value
      if (!next && photoPreview) return;
    }
    setPhotoPreview(next);
  }, [profile?.photoURL]);

  useEffect(() => {
    if (publicWriter?.name) setDisplayName(publicWriter.name);
    else setDisplayName(profile?.name || profile?.displayName || writerAuth?.username || "Admin Writer");
    if (publicWriter) {
      if (publicWriter.specialty != null) setPwSpecialty(publicWriter.specialty || "");
      if (publicWriter.bio != null) setPwBio(publicWriter.bio || "");
      if (publicWriter.location != null) setPwLocation(publicWriter.location || "");
      if (publicWriter.languages != null) setPwLanguages(publicWriter.languages || "");
      if (publicWriter.experience != null) setPwExperience(publicWriter.experience || "");
      if (publicWriter.rating != null) setPwRating(String(publicWriter.rating));
      if (publicWriter.orders != null) setPwOrders(String(publicWriter.orders));
      if (publicWriter.title != null) setPwTitle(publicWriter.title || "");
      if (publicWriter.photoURL) setPhotoPreview(publicWriter.photoURL);
    }
  }, [profile?.name, profile?.displayName, writerAuth?.username, publicWriter]);

  useEffect(() => {
    setMfaOn(profile?.mfaEnabled !== false);
  }, [profile?.mfaEnabled]);

  useEffect(() => {
    setPresenceLocal(presenceMode || "auto");
  }, [presenceMode]);

  const save = (e) => {
    e.preventDefault();
    // Password change is handled via Firebase reset for real accounts;
    // keep local writerAuth for demo compatibility.
    if (writerAuth?.password && curPass && curPass !== writerAuth.password) {
      setMsg({ ok: false, text: "Current password is incorrect." });
      return;
    }
    const next = {
      username: username.trim() || writerAuth?.username || "admin",
      password: newPass.length >= 8 ? newPass : writerAuth?.password,
      secret: secret.trim() || writerAuth?.secret,
    };
    onSaveAuth?.(next);
    setCurPass("");
    setNewPass("");
    setMsg({ ok: true, text: "Settings saved." });
  };

  const toggleMfa = async () => {
    const next = !mfaOn;
    setMfaOn(next);
    try {
      await onToggleMfa?.(next);
      setMsg({
        ok: true,
        text: next
          ? "Two-factor authentication enabled. Codes will be emailed on login."
          : "Two-factor authentication disabled.",
      });
    } catch (e) {
      setMfaOn(!next);
      setMsg({ ok: false, text: e.message || "Could not update 2FA." });
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-xl font-semibold text-ink sm:text-2xl">Settings</h2>
        <p className="text-sm text-slate">Account security, notifications, and recovery.</p>
      </div>

      {/* Public top-writer profile — full card on /writers */}
      <div className="rounded-2xl border border-line bg-white p-5">
        <h3 className="font-semibold text-ink">Top writer · public profile</h3>
        <p className="mt-1 text-sm text-ink-soft">
          This is the featured desk-lead profile on <strong>/writers</strong>. Edit every field below —
          name, photo, specialty, bio, stats — and clients see the same name and photo in order chat.
        </p>
        <div className="mt-4 flex flex-wrap items-start gap-5">
          <div
            className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border border-line text-lg font-bold text-white shadow-sm"
            style={{ background: photoPreview ? undefined : "#0056b3" }}
          >
            {photoPreview ? (
              <img
                src={photoPreview}
                alt={displayName || "Profile"}
                className="h-full w-full object-cover"
              />
            ) : (
              String(displayName || "Admin")
                .split(/\s+/)
                .map((w) => w[0])
                .join("")
                .slice(0, 2)
                .toUpperCase() || "AW"
            )}
          </div>
          <div className="min-w-0 flex-1 space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-line bg-slate-tint px-3 py-2 text-sm font-semibold text-ink hover:bg-white">
                {photoBusy ? "Uploading…" : "Choose photo"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  disabled={photoBusy}
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    if (!file) return;
                    if (!file.type?.startsWith("image/")) {
                      setMsg({ ok: false, text: "Please choose a JPG, PNG, or WebP image." });
                      return;
                    }
                    if (file.size > 8 * 1024 * 1024) {
                      setMsg({ ok: false, text: "Photo must be 8 MB or smaller." });
                      return;
                    }
                    setPhotoBusy(true);
                    setMsg(null);
                    try {
                      const photoURL = await withTimeout(
                        compressImageFile(file),
                        12000,
                        "Image processing timed out. Try a smaller photo."
                      );
                      localPhotoLock.current = true;
                      setPhotoPreview(photoURL);
                      if (typeof onSavePhoto === "function") {
                        await withTimeout(
                          onSavePhoto(photoURL),
                          12000,
                          "Saving timed out. Check your connection and try again."
                        );
                      }
                      setMsg({
                        ok: true,
                        text: "Profile photo saved — visible on /writers, sidebar, and to clients.",
                      });
                    } catch (err) {
                      localPhotoLock.current = false;
                      setPhotoPreview(profile?.photoURL || publicWriter?.photoURL || "");
                      setMsg({ ok: false, text: err?.message || "Could not save photo." });
                    } finally {
                      setPhotoBusy(false);
                    }
                  }}
                />
              </label>
              {photoPreview && (
                <button
                  type="button"
                  className="text-sm font-medium text-danger hover:underline"
                  disabled={photoBusy}
                  onClick={async () => {
                    setPhotoBusy(true);
                    setMsg(null);
                    try {
                      localPhotoLock.current = true;
                      setPhotoPreview("");
                      if (typeof onSavePhoto === "function") {
                        await withTimeout(onSavePhoto(""), 10000, "Remove timed out. Try again.");
                      }
                      localPhotoLock.current = false;
                      setMsg({ ok: true, text: "Profile photo removed." });
                    } catch (err) {
                      localPhotoLock.current = false;
                      setPhotoPreview(profile?.photoURL || "");
                      setMsg({ ok: false, text: err?.message || "Could not remove photo." });
                    } finally {
                      setPhotoBusy(false);
                    }
                  }}
                >
                  Remove photo
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-medium">Display name</label>
            <input
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="e.g. Stephen Kings"
              className="w-full rounded-[10px] border border-line px-3.5 py-2.5 outline-none focus:border-blue"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">Badge / title</label>
            <input
              value={pwTitle}
              onChange={(e) => setPwTitle(e.target.value)}
              placeholder="Desk lead · Top writer"
              className="w-full rounded-[10px] border border-line px-3.5 py-2.5 outline-none focus:border-blue"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">Specialty</label>
            <input
              value={pwSpecialty}
              onChange={(e) => setPwSpecialty(e.target.value)}
              placeholder="e.g. Research & Academic Writing"
              className="w-full rounded-[10px] border border-line px-3.5 py-2.5 outline-none focus:border-blue"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">Location</label>
            <input
              value={pwLocation}
              onChange={(e) => setPwLocation(e.target.value)}
              placeholder="Remote · Worldwide"
              className="w-full rounded-[10px] border border-line px-3.5 py-2.5 outline-none focus:border-blue"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">Languages</label>
            <input
              value={pwLanguages}
              onChange={(e) => setPwLanguages(e.target.value)}
              placeholder="English, French"
              className="w-full rounded-[10px] border border-line px-3.5 py-2.5 outline-none focus:border-blue"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">Experience</label>
            <input
              value={pwExperience}
              onChange={(e) => setPwExperience(e.target.value)}
              placeholder="10+ years"
              className="w-full rounded-[10px] border border-line px-3.5 py-2.5 outline-none focus:border-blue"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">Rating (0–5)</label>
            <input
              value={pwRating}
              onChange={(e) => setPwRating(e.target.value)}
              placeholder="4.9"
              className="w-full rounded-[10px] border border-line px-3.5 py-2.5 outline-none focus:border-blue"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">Orders completed</label>
            <input
              value={pwOrders}
              onChange={(e) => setPwOrders(e.target.value)}
              placeholder="500"
              className="w-full rounded-[10px] border border-line px-3.5 py-2.5 outline-none focus:border-blue"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-medium">About / bio (~100 words)</label>
            <textarea
              value={pwBio}
              onChange={(e) => setPwBio(e.target.value)}
              rows={5}
              placeholder="Full bio shown on the public Writers page…"
              className="w-full rounded-[10px] border border-line px-3.5 py-2.5 outline-none focus:border-blue"
            />
          </div>
        </div>
        <div className="mt-4">
          <Button
            type="button"
            disabled={pwBusy}
            onClick={async () => {
              const name = displayName.trim();
              if (!name) {
                setMsg({ ok: false, text: "Display name cannot be empty." });
                return;
              }
              setPwBusy(true);
              setMsg(null);
              try {
                const payload = {
                  name,
                  title: pwTitle.trim(),
                  specialty: pwSpecialty.trim(),
                  bio: pwBio.trim(),
                  location: pwLocation.trim(),
                  languages: pwLanguages.trim(),
                  experience: pwExperience.trim(),
                  rating: pwRating,
                  orders: pwOrders,
                  photoURL: photoPreview || "",
                };
                await onSaveProfile?.(payload);
                setMsg({
                  ok: true,
                  text: "Top writer profile saved — live on /writers and in client chat.",
                });
              } catch (err) {
                setMsg({ ok: false, text: err.message || "Could not save profile." });
              } finally {
                setPwBusy(false);
              }
            }}
          >
            {pwBusy ? "Saving…" : "Save public profile"}
          </Button>
        </div>
      </div>

      {/* 2FA */}
      <div className="rounded-2xl border border-line bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h3 className="font-semibold text-ink">Two-factor authentication</h3>
            <p className="mt-1 text-sm text-ink-soft max-w-lg">
              When enabled, signing in requires a one-time code sent to{" "}
              <strong>{profile?.email || ADMIN_EMAIL}</strong> after the password step.
              Codes expire in 10 minutes.
            </p>
          </div>
          <button
            type="button"
            onClick={toggleMfa}
            className={`relative h-8 w-14 shrink-0 rounded-full transition ${
              mfaOn ? "bg-blue" : "bg-slate-300"
            }`}
            aria-pressed={mfaOn}
          >
            <span
              className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition ${
                mfaOn ? "left-7" : "left-1"
              }`}
            />
          </button>
        </div>
        <p className="mt-3 text-xs text-slate">
          Status:{" "}
          <span className={mfaOn ? "font-semibold text-success" : "font-semibold text-slate"}>
            {mfaOn ? "Enabled" : "Disabled"}
          </span>
          {" · "}
          Email delivery is configured via EmailJS in{" "}
          <code className="text-[0.7rem]">.env</code>.
        </p>
      </div>

      {/* Presence */}
      <div className="rounded-2xl border border-line bg-white p-5">
        <h3 className="font-semibold text-ink">Online status</h3>
        <p className="mt-1 text-sm text-ink-soft">
          Clients see whether the desk is online. Use Offline to appear away even if this tab is open.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {[
            { id: "auto", label: "Auto (this tab)" },
            { id: "online", label: "Online" },
            { id: "offline", label: "Offline" },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={async () => {
                setPresenceLocal(opt.id);
                await onSetPresenceMode?.(opt.id);
                setMsg({ ok: true, text: `Presence set to ${opt.label}.` });
              }}
              className={`rounded-lg border px-3 py-1.5 text-sm font-medium ${
                presence === opt.id
                  ? "border-blue bg-blue-tint text-blue-dark"
                  : "border-line text-slate hover:border-blue"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Notification sound */}
      <div className="rounded-2xl border border-line bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h3 className="font-semibold text-ink">Notification sound</h3>
            <p className="mt-1 text-sm text-ink-soft max-w-lg">
              Play a short chime when new notifications or live-chat messages arrive.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              const next = !soundOn;
              setSoundOn(next);
              setNotificationSoundEnabled(next);
              if (next) playNotificationSound();
            }}
            className={`relative h-8 w-14 shrink-0 rounded-full transition ${
              soundOn ? "bg-blue" : "bg-slate-300"
            }`}
            aria-pressed={soundOn}
          >
            <span
              className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition ${
                soundOn ? "left-7" : "left-1"
              }`}
            />
          </button>
        </div>
      </div>

      {/* Pricing */}
      <div className="rounded-2xl border border-line bg-white p-5">
        <h3 className="font-semibold text-ink">Pricing & academic levels</h3>
        <p className="mt-1 text-sm text-ink-soft">
          Set cost per word by academic level and words per page. Customers only see the level name
          on the order form; rates are admin-only.
        </p>
        <form
          className="mt-4 space-y-4"
          onSubmit={async (e) => {
            e.preventDefault();
            const wpp = Number(wordsPerPage);
            if (!(wpp > 0)) {
              setMsg({ ok: false, text: "Enter a valid positive number for words per page." });
              return;
            }
            const academicLevels = [];
            for (const l of levels) {
              const rate = Number(l.rate);
              if (!(rate > 0)) {
                setMsg({ ok: false, text: `Enter a valid rate for ${l.label}.` });
                return;
              }
              academicLevels.push({
                id: l.id,
                label: l.label,
                rate,
              });
            }
            const defaultRate =
              academicLevels.find((l) => l.id === "undergraduate")?.rate ||
              academicLevels[0]?.rate ||
              0.04;
            try {
              await onSavePricing?.({
                wordRate: defaultRate,
                wordsPerPage: wpp,
                academicLevels,
              });
              setMsg({
                ok: true,
                text: `Pricing saved: ${academicLevels.length} levels · ${wpp} words/page.`,
              });
            } catch (err) {
              setMsg({ ok: false, text: err.message || "Could not save pricing." });
            }
          }}
        >
          <div className="max-w-xs">
            <label className="mb-1.5 block text-sm font-medium">Words per page</label>
            <input
              type="number"
              step="1"
              min="1"
              required
              value={wordsPerPage}
              onChange={(e) => setWordsPerPage(e.target.value)}
              className="w-full rounded-[10px] border border-line px-3.5 py-2.5 outline-none focus:border-blue"
            />
            <p className="mt-1 text-xs text-slate">Default: 275 words = 1 page</p>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">Academic level · rate / word (USD)</label>
            <div className="space-y-2">
              {levels.map((l, idx) => (
                <div
                  key={l.id}
                  className="grid grid-cols-[1fr_120px] items-center gap-3 rounded-xl border border-line bg-slate-tint/40 px-3 py-2"
                >
                  <span className="text-sm font-medium text-ink">{l.label}</span>
                  <input
                    type="number"
                    step="0.001"
                    min="0.001"
                    required
                    value={l.rate}
                    onChange={(e) => {
                      const next = [...levels];
                      next[idx] = { ...next[idx], rate: e.target.value };
                      setLevels(next);
                    }}
                    className="w-full rounded-[10px] border border-line bg-white px-3 py-2 text-sm outline-none focus:border-blue"
                    aria-label={`Rate for ${l.label}`}
                  />
                </div>
              ))}
            </div>
            <p className="mt-2 text-xs text-slate">
              Recommended defaults: High School $0.025 · College $0.030 · Undergraduate $0.040 ·
              Master $0.060 · Ph.D. $0.080
            </p>
          </div>

          <div>
            <Button type="submit">Save pricing</Button>
            <p className="mt-2 text-xs text-slate">
              Example (Undergraduate): 5 pages × {wordsPerPage || 275} words × $
              {levels.find((l) => l.id === "undergraduate")?.rate || "0.04"} ={" "}
              <strong>
                $
                {(
                  (Number(wordsPerPage) || 275) *
                  5 *
                  (Number(levels.find((l) => l.id === "undergraduate")?.rate) || 0.04)
                ).toFixed(2)}
              </strong>
            </p>
          </div>
        </form>
      </div>

      <form onSubmit={save} className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-4 rounded-2xl border border-line bg-white p-5">
          <h3 className="font-semibold text-ink">Account</h3>
          <div>
            <label className="mb-1.5 block text-sm font-medium">Username</label>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full rounded-[10px] border border-line px-3.5 py-2.5 outline-none focus:border-blue"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">Current password</label>
            <input
              type="password"
              value={curPass}
              onChange={(e) => setCurPass(e.target.value)}
              className="w-full rounded-[10px] border border-line px-3.5 py-2.5 outline-none focus:border-blue"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">New password (blank to keep)</label>
            <input
              type="password"
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              placeholder="At least 8 characters"
              className="w-full rounded-[10px] border border-line px-3.5 py-2.5 outline-none focus:border-blue"
            />
          </div>
        </div>
        <div className="space-y-4 rounded-2xl border border-line bg-white p-5">
          <h3 className="font-semibold text-ink">Password recovery</h3>
          <div>
            <label className="mb-1.5 block text-sm font-medium">Security answer (first pet)</label>
            <input
              value={secret}
              onChange={(e) => setSecret(e.target.value)}
              className="w-full rounded-[10px] border border-line px-3.5 py-2.5 outline-none focus:border-blue"
            />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" defaultChecked className="rounded" /> Weekly earnings summary
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" defaultChecked className="rounded" /> New order notifications
          </label>
          {msg && (
            <div
              className={`rounded-lg px-3 py-2 text-sm ${
                msg.ok ? "bg-green-50 text-success" : "bg-red-50 text-danger"
              }`}
            >
              {msg.text}
            </div>
          )}
          <Button type="submit">Save settings</Button>
        </div>
      </form>

      {onResetDemo && (
        <div className="rounded-2xl border border-danger/30 bg-red-50/50 p-5">
          <h3 className="font-semibold text-ink">Demo data</h3>
          <p className="mt-1 text-sm text-ink-soft">
            Reset orders, customers, blogs, and samples to the original prototype seed. This cannot be
            undone.
          </p>
          <Button
            type="button"
            variant="danger"
            className="mt-3"
            onClick={() => {
              if (window.confirm("Reset all demo data?")) onResetDemo();
            }}
          >
            Reset demo data
          </Button>
        </div>
      )}
    </div>
  );
}
