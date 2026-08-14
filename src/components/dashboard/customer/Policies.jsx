import { useMemo } from "react";
import { Link } from "react-router-dom";
import { useApp } from "../../../context/AppContext";

export default function CustomerPolicies() {
  const { db } = useApp();
  const page = useMemo(() => {
    const pages = db.pages || [];
    return pages.find((p) => p.id === "policies" || p.slug === "policies");
  }, [db.pages]);

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h2 className="font-display text-xl font-semibold text-ink sm:text-2xl">{page?.title || "Policies"}</h2>
      <div className="space-y-4 rounded-2xl border border-line bg-white p-5 text-sm leading-relaxed text-ink-soft">
        <div className="whitespace-pre-wrap">
          {page?.body ||
            "Platform policies will appear here once published from the writer desk."}
        </div>
        <section>
          <h3 className="font-semibold text-ink">Legal</h3>
          <p className="mt-2">
            <Link to="/policies" className="text-blue hover:underline">Policies</Link>
            {" · "}
            <Link to="/privacy" className="text-blue hover:underline">Privacy Policy</Link>
            {" · "}
            <Link to="/terms" className="text-blue hover:underline">Terms of Service</Link>
          </p>
        </section>
      </div>
    </div>
  );
}
