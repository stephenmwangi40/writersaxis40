import { Link } from "react-router-dom";
import MarketingLayout from "../../components/layout/MarketingLayout";
import Button from "../../components/ui/Button";
import {
  AboutTeamSvg,
  AboutMissionSvg,
  AboutTrustSvg,
  AboutSpeedSvg,
} from "../../components/marketing/MarketingIllustrations";

const pillars = [
  {
    title: "Specialist writers",
    body: "Vetted professionals matched to your brief — not generic freelancers.",
    Icon: AboutMissionSvg,
  },
  {
    title: "Transparent escrow",
    body: "Payments stay pending until you approve the draft. No surprises.",
    Icon: AboutTrustSvg,
  },
  {
    title: "Tracked delivery",
    body: "Shared timeline, messages, and files so status stays clear on every device.",
    Icon: AboutSpeedSvg,
  },
];

export default function AboutPage() {
  return (
    <MarketingLayout>
      <section className="relative overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1920&q=80"
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-ink/70" aria-hidden />
        <div className="container-app relative py-14 text-center text-white sm:py-16 lg:py-20">
          <p className="mb-3 text-[0.78rem] font-semibold uppercase tracking-[0.12em] text-gold">About</p>
          <h1 className="font-display text-3xl font-semibold sm:text-4xl lg:text-5xl">Writing that ships decisions</h1>
          <p className="mx-auto mt-4 max-w-xl text-white/90">
            Writers Axis matches founders and teams with vetted writers — tracked from brief to delivery.
          </p>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="container-app">
          <div className="mx-auto max-w-3xl text-center">
            <AboutTeamSvg className="mb-8 h-36 w-full max-w-sm mx-auto sm:h-44" />
            <p className="text-[1.02rem] leading-relaxed text-ink-soft">
              We built Writers Axis for people who need clear, specialist writing without hiring a full-time desk.
              Every order has a shared timeline, messages, and files so status meetings stay short.
            </p>
            <p className="mt-4 text-[1.02rem] leading-relaxed text-ink-soft">
              Pricing is transparent at <strong className="text-ink">$0.04 per word</strong>. Client payments sit in
              escrow-style pending status until you approve the draft.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {pillars.map(({ title, body, Icon }) => (
              <div
                key={title}
                className="rounded-2xl border border-line bg-white p-6 text-center shadow-sm transition hover:border-blue/30 hover:shadow-md"
              >
                <Icon className="mb-4 h-20 w-20 mx-auto sm:h-24 sm:w-24" />
                <h3 className="font-display text-lg font-semibold text-ink">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{body}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button to="/order">Start a project</Button>
            <Button to="/contact" variant="outline">
              Contact us
            </Button>
          </div>
        </div>
      </section>
    </MarketingLayout>
  );
}
