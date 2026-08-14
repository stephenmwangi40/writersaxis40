import { useMemo, useEffect, useState } from "react";
import MarketingLayout from "../../components/layout/MarketingLayout";
import { getDB } from "../../lib/db";
import { formatDate } from "../../lib/dates";
import {
  TermsDocSvg,
  TermsBalanceSvg,
  TermsHandshakeSvg,
  TermsCheckSvg,
} from "../../components/marketing/MarketingIllustrations";

const highlights = [
  {
    title: "Clear scope",
    body: "Each order defines pages, deadline, and level. Revisions stay within the agreed brief.",
    Icon: TermsCheckSvg,
  },
  {
    title: "Fair payment",
    body: "Funds release after you approve delivery. Cancellations follow the published refund rules.",
    Icon: TermsBalanceSvg,
  },
  {
    title: "Mutual respect",
    body: "Professional conduct on both sides. Abuse or IP violations may suspend accounts.",
    Icon: TermsHandshakeSvg,
  },
];

export default function Terms() {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const on = () => setTick((n) => n + 1);
    window.addEventListener("inkwell-db-updated", on);
    const id = setInterval(on, 3000);
    return () => {
      window.removeEventListener("inkwell-db-updated", on);
      clearInterval(id);
    };
  }, []);

  const page = useMemo(() => {
    const pages = getDB().pages || [];
    return pages.find((p) => p.id === "terms" || p.slug === "terms");
  }, [tick]);

  return (
    <MarketingLayout>
      <section className="border-b border-line bg-slate-tint/40 py-10 sm:py-14">
        <div className="container-app text-center">
          <TermsDocSvg className="mb-6 h-32 w-full max-w-xs mx-auto sm:h-40 sm:max-w-sm" />
          <h1 className="font-display text-3xl font-semibold text-ink sm:text-4xl">
            {page?.title || "Terms of Service"}
          </h1>
          {page?.updatedAt && (
            <p className="mt-2 text-sm text-slate">Updated {formatDate(page.updatedAt)}</p>
          )}
          <p className="mx-auto mt-3 max-w-xl text-ink-soft">
            The rules that govern orders, accounts, and use of the Writers Axis platform.
          </p>
        </div>
      </section>

      <section className="py-10 sm:py-12">
        <div className="container-app">
          <div className="grid gap-5 sm:grid-cols-3">
            {highlights.map(({ title, body, Icon }) => (
              <div
                key={title}
                className="rounded-2xl border border-line bg-white p-5 text-center shadow-sm"
              >
                <Icon className="mb-3 h-16 w-16 mx-auto sm:h-20 sm:w-20" />
                <h3 className="font-semibold text-ink">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{body}</p>
              </div>
            ))}
          </div>

          <div className="mx-auto mt-10 max-w-3xl rounded-2xl border border-line bg-white p-6 sm:p-8">
            <div className="whitespace-pre-wrap text-sm leading-relaxed text-ink-soft">
              {page?.body ||
                "Terms of service content will appear here once published from the writer desk. By placing an order or creating an account you agree to the published terms, including delivery timelines, revision policy, and acceptable use of the platform."}
            </div>
          </div>
        </div>
      </section>
    </MarketingLayout>
  );
}
