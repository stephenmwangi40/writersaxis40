import { useState } from "react";
import MarketingLayout from "../../components/layout/MarketingLayout";
import Button from "../../components/ui/Button";
import { createDoc, cols } from "../../lib/db";
import { notifyAdmin } from "../../lib/notify";
import {
  ContactHeroSvg,
  MailSvg,
  HoursSvg,
  ReplySvg,
} from "../../components/marketing/MarketingIllustrations";

export default function ContactPage() {
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ name: "", email: "", message: "" });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const id = "ct" + Date.now();
      const data = {
        id,
        name: form.name.trim(),
        email: form.email.trim(),
        message: form.message.trim(),
        read: false,
        reply: "",
        createdAt: new Date().toISOString(),
      };
      await createDoc(cols.contacts, data, id);
      await notifyAdmin({
        type: "contact",
        subject: `Contact form: ${data.name}`,
        message: data.message,
        meta: { email: data.email, name: data.name, contactId: id },
      });
      setSent(true);
      setForm({ name: "", email: "", message: "" });
    } catch (err) {
      setError(err.message || "Could not send. Please try again or email us directly.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <MarketingLayout>
      <section className="border-b border-line bg-gradient-to-b from-slate-tint/50 to-white py-12 sm:py-16 lg:py-20">
        <div className="container-app grid items-center gap-8 lg:grid-cols-2">
          <div className="text-center lg:text-left">
            <p className="mb-2 text-[0.78rem] font-semibold uppercase tracking-[0.08em] text-blue">Contact</p>
            <h1 className="font-display text-3xl font-semibold text-ink sm:text-4xl">Talk to the desk</h1>
            <p className="mt-3 text-ink-soft">Mon–Fri · 9am–6pm ET · We reply within one business day.</p>
          </div>
          <div className="flex justify-center lg:justify-end">
            <ContactHeroSvg className="h-44 w-full max-w-md sm:h-52" />
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16 lg:py-20">
        <div className="container-app">
          <div className="mx-auto mb-10 grid max-w-4xl gap-4 sm:grid-cols-3">
            <div className="flex flex-col items-center rounded-2xl border border-line bg-white p-4 text-center shadow-sm">
              <MailSvg />
              <h3 className="mt-2 font-semibold text-ink">Email</h3>
              <a href="mailto:writersaxis1@gmail.com" className="mt-1 text-sm text-blue hover:underline">
                writersaxis1@gmail.com
              </a>
            </div>
            <div className="flex flex-col items-center rounded-2xl border border-line bg-white p-4 text-center shadow-sm">
              <HoursSvg />
              <h3 className="mt-2 font-semibold text-ink">Hours</h3>
              <p className="mt-1 text-sm text-slate">Mon–Fri · 9am–6pm ET</p>
            </div>
            <div className="flex flex-col items-center rounded-2xl border border-line bg-white p-4 text-center shadow-sm">
              <ReplySvg />
              <h3 className="mt-2 font-semibold text-ink">Reply time</h3>
              <p className="mt-1 text-sm text-slate">Within one business day</p>
            </div>
          </div>

          <div className="mx-auto grid max-w-4xl gap-8 lg:grid-cols-2">
            <form className="space-y-4 rounded-2xl border border-line bg-white p-5 sm:p-6" onSubmit={onSubmit}>
              {error && <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-danger">{error}</div>}
              <div>
                <label className="mb-1.5 block text-sm font-medium">Name</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-[10px] border border-line px-3.5 py-2.5 outline-none focus:border-blue"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium">Email</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full rounded-[10px] border border-line px-3.5 py-2.5 outline-none focus:border-blue"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium">Message</label>
                <textarea
                  required
                  rows={5}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full rounded-[10px] border border-line px-3.5 py-2.5 outline-none focus:border-blue"
                />
              </div>
              {sent && (
                <div className="rounded-lg bg-green-50 px-3 py-2 text-sm text-success">
                  Thanks — your message was received. We’ll reply by email soon.
                </div>
              )}
              <Button type="submit" className="w-full sm:w-auto" disabled={loading}>
                {loading ? "Sending…" : "Send message"}
              </Button>
            </form>
            <div className="flex flex-col justify-center rounded-2xl border border-line bg-slate-tint/40 p-5 sm:p-6 text-sm text-ink-soft space-y-4">
              <div className="flex justify-center sm:justify-start">
                <MailSvg className="h-16 w-16" />
              </div>
              <div>
                <h3 className="font-semibold text-ink">What happens next</h3>
                <p className="mt-1.5">
                  Your message is saved to the writer desk inbox. You’ll receive a reply by email
                  (and it stays on file in admin).
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-ink">Prefer email?</h3>
                <p className="mt-1.5">
                  Write us at{" "}
                  <a href="mailto:writersaxis1@gmail.com" className="text-blue hover:underline">
                    writersaxis1@gmail.com
                  </a>
                  .
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </MarketingLayout>
  );
}
