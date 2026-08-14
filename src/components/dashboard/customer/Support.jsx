import { useState } from "react";
import { sortByDateDesc } from "../../../lib/dates";
import Button from "../../ui/Button";
import { Link } from "react-router-dom";

export default function CustomerSupport({ tickets = [], onSubmit }) {
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [sent, setSent] = useState(false);
  const mine = [...tickets].sort((a, b) => sortByDateDesc(a, b, "createdAt"));

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-xl font-semibold text-ink sm:text-2xl">Support</h2>
        <p className="text-sm text-slate">We’re here Mon–Fri · 9am–6pm ET</p>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <form
          className="space-y-4 rounded-2xl border border-line bg-white p-5"
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit?.({ subject, body });
            setSent(true);
            setSubject("");
            setBody("");
          }}
        >
          <div>
            <label className="mb-1.5 block text-sm font-medium">Subject</label>
            <input required value={subject} onChange={(e) => setSubject(e.target.value)} className="w-full rounded-[10px] border border-line px-3.5 py-2.5 outline-none focus:border-blue" />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">How can we help?</label>
            <textarea required rows={5} value={body} onChange={(e) => setBody(e.target.value)} className="w-full rounded-[10px] border border-line px-3.5 py-2.5 outline-none focus:border-blue" />
          </div>
          {sent && <div className="rounded-lg bg-green-50 px-3 py-2 text-sm text-success">Message sent — we’ll reply here and by email.</div>}
          <Button type="submit">Send</Button>
        </form>

        <div className="space-y-4">
          <div className="rounded-2xl border border-line bg-white p-5 text-sm text-ink-soft space-y-3">
            <p><strong className="text-ink">Email:</strong> <a href="mailto:writersaxis1@gmail.com" className="text-blue">writersaxis1@gmail.com</a></p>
            <p><strong className="text-ink">Pricing:</strong> Rates by academic level · secure escrow checkout</p>
            <p>
              <Link to="/privacy" className="text-blue hover:underline">Privacy</Link>
              {" · "}
              <Link to="/terms" className="text-blue hover:underline">Terms</Link>
              {" · "}
              <Link to="/faq" className="text-blue hover:underline">FAQ</Link>
            </p>
          </div>

          <div className="rounded-2xl border border-line bg-white p-5">
            <h3 className="font-semibold text-ink">Your tickets</h3>
            {mine.length === 0 ? (
              <p className="mt-2 text-sm text-slate">No tickets yet.</p>
            ) : (
              <ul className="mt-3 space-y-3">
                {mine.map((t) => (
                  <li key={t.id} className="rounded-lg border border-line px-3 py-2 text-sm">
                    <div className="font-medium text-ink">{t.subject}</div>
                    <div className="mt-1 text-slate whitespace-pre-wrap">{t.body}</div>
                    {t.reply && (
                      <div className="mt-2 rounded-lg bg-green-50 px-3 py-2 text-success">
                        <span className="text-xs font-semibold">Admin reply</span>
                        <div className="mt-0.5 text-ink whitespace-pre-wrap">{t.reply}</div>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
