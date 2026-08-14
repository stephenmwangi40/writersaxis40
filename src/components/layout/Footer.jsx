import { VisaIcon, MastercardIcon, CryptoIcon } from "../dashboard/shared/PaymentIcons";
import { Link, useNavigate, useLocation } from "react-router-dom";
import Logo from "../ui/Logo";

/** Footer link that always scrolls to top of the target page, or to a hash section. */
function FooterNavLink({ to, children, className = "hover:text-gold" }) {
  const navigate = useNavigate();
  const location = useLocation();

  const onClick = (e) => {
    e.preventDefault();
    const [path, hashPart] = to.split("#");
    const pathname = path || "/";
    const hash = hashPart ? `#${hashPart}` : "";

    const go = () => {
      if (hash) {
        // Defer until after route paint
        requestAnimationFrame(() => {
          const id = hashPart;
          const el = document.getElementById(id);
          const header = document.querySelector(".site-header");
          const offset = (header?.getBoundingClientRect().height || 72) + 8;
          if (el) {
            const top = el.getBoundingClientRect().top + window.scrollY - offset;
            window.scrollTo({ top: Math.max(0, top), left: 0, behavior: "smooth" });
          } else {
            window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
          }
        });
      } else {
        window.scrollTo({ top: 0, left: 0, behavior: "auto" });
      }
    };

    // Same path — just scroll
    if (location.pathname === pathname) {
      if (hash) {
        // Update hash in URL for consistency
        if (location.hash !== hash) {
          navigate({ pathname, hash }, { replace: false });
        }
        go();
      } else {
        window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
      }
      return;
    }

    navigate({ pathname, hash });
    // ScrollToTop also runs; extra tick for safety after navigation
    setTimeout(go, 60);
  };

  return (
    <Link to={to} onClick={onClick} className={className}>
      {children}
    </Link>
  );
}

const socials = [
  {
    name: "Twitter / X",
    href: "https://twitter.com/writersaxis",
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden>
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/company/writers-axis",
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden>
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
      </svg>
    ),
  },
  {
    name: "Facebook",
    href: "https://www.facebook.com/writersaxis",
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden>
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
      </svg>
    ),
  },
  {
    name: "Instagram",
    href: "https://www.instagram.com/writersaxis",
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden>
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
      </svg>
    ),
  },
];

/** Compact brand illustration under logo — balances the first column with the other three */
function FooterBrandArt() {
  return (
    <svg
      viewBox="0 0 220 72"
      className="mt-4 w-full max-w-[220px]"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      {/* Document card */}
      <rect x="2" y="8" width="58" height="56" rx="7" fill="#ffffff" fillOpacity="0.07" stroke="#ffffff" strokeWidth="1.15" strokeOpacity="0.28" />
      <path d="M14 24h34M14 34h34M14 44h22" stroke="#FFD700" strokeWidth="1.8" strokeLinecap="round" strokeOpacity="0.8" />
      {/* Pen tip */}
      <path d="M48 48l12-12 6 6-12 12-7 1.5 1.5-7.5z" fill="#007BFF" fillOpacity="0.85" />
      <path d="M54 42l6 6" stroke="#FFD700" strokeWidth="1.2" strokeLinecap="round" />
      {/* Axis arc */}
      <path d="M78 20c22-12 56-8 68 12 10 16 4 40-18 50-18 8-44 4-56-12-10-14-8-36 6-50z" fill="#007BFF" fillOpacity="0.28" />
      <path d="M98 40c10-8 28-8 36 4" stroke="#FFD700" strokeWidth="1.8" strokeLinecap="round" strokeOpacity="0.85" />
      <circle cx="108" cy="34" r="2.8" fill="#FFD700" />
      {/* Target / delivery */}
      <circle cx="188" cy="36" r="22" fill="#ffffff" fillOpacity="0.06" stroke="#ffffff" strokeWidth="1" strokeOpacity="0.25" />
      <circle cx="188" cy="36" r="12" stroke="#007BFF" strokeWidth="1.5" strokeOpacity="0.7" />
      <circle cx="188" cy="36" r="4" fill="#FFD700" />
      <path d="M188 20v4M188 48v4M172 36h4M200 36h4" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" strokeOpacity="0.35" />
    </svg>
  );
}

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-14 bg-ink text-[#c9ccd1] sm:mt-16">
      <div className="container-app py-12 sm:py-14">
        <div className="footer-grid">
          <div className="min-w-0">
            <div className="mb-2.5 flex items-center gap-2.5 sm:mb-3.5">
              <Logo size={28} />
              <span className="font-display text-base font-semibold text-white sm:text-[1.22rem]">Writers Axis</span>
            </div>
            <p className="text-[0.8rem] leading-relaxed text-[#9aa0aa] sm:max-w-[280px] sm:text-[0.95rem]">
              Professional writers matched to your brief — with a shared tracker from assignment to delivery.
            </p>
            <FooterBrandArt />
          </div>
          <div className="min-w-0">
            <h4 className="mb-2.5 text-xs font-bold text-white sm:mb-3.5 sm:text-sm">Product</h4>
            <ul className="space-y-1.5 text-[0.82rem] sm:space-y-2 sm:text-[0.92rem]">
              <li><FooterNavLink to="/#services">Services</FooterNavLink></li>
              <li><FooterNavLink to="/#process">How it works</FooterNavLink></li>
              <li><FooterNavLink to="/#writers">Writers</FooterNavLink></li>
              <li><FooterNavLink to="/#testimonials">Testimonials</FooterNavLink></li>
              <li><FooterNavLink to="/samples">Samples</FooterNavLink></li>
              <li><FooterNavLink to="/citations">Citation generator</FooterNavLink></li>
              <li><FooterNavLink to="/plagiarism-checker">Free plagiarism checker</FooterNavLink></li>
              <li><FooterNavLink to="/blogs">Blog</FooterNavLink></li>
              <li><FooterNavLink to="/#pricing">Pricing</FooterNavLink></li>
              <li><FooterNavLink to="/#faq">FAQ</FooterNavLink></li>
              <li><FooterNavLink to="/order">Order Now</FooterNavLink></li>
            </ul>
          </div>
          <div className="min-w-0">
            <h4 className="mb-2.5 text-xs font-bold text-white sm:mb-3.5 sm:text-sm">Account</h4>
            <ul className="space-y-1.5 text-[0.82rem] sm:space-y-2 sm:text-[0.92rem]">
              <li><FooterNavLink to="/login">Customer login</FooterNavLink></li>
              <li><FooterNavLink to="/signup">Sign up</FooterNavLink></li>
              <li><FooterNavLink to="/writer-login">Writer login</FooterNavLink></li>
              <li><FooterNavLink to="/forgot-password">Reset password</FooterNavLink></li>
            </ul>
            <div className="mt-4 flex flex-wrap items-center gap-2.5 sm:mt-5">
              {socials.map((s) => (
                <a
                  key={s.name}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.name}
                  title={s.name}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-[#c9ccd1] transition hover:border-gold/50 hover:bg-white/10 hover:text-gold"
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>
          <div className="min-w-0">
            <h4 className="mb-2.5 text-xs font-bold text-white sm:mb-3.5 sm:text-sm">Legal & contact</h4>
            <ul className="space-y-1.5 text-[0.82rem] sm:space-y-2 sm:text-[0.92rem]">
              <li><FooterNavLink to="/about">About</FooterNavLink></li>
              <li><FooterNavLink to="/contact">Contact</FooterNavLink></li>
              <li><FooterNavLink to="/policies">Policies</FooterNavLink></li>
              <li><FooterNavLink to="/privacy">Privacy</FooterNavLink></li>
              <li><FooterNavLink to="/terms">Terms</FooterNavLink></li>
              <li><a href="mailto:writersaxis1@gmail.com" className="hover:text-gold">writersaxis1@gmail.com</a></li>
              <li className="text-[#9aa0aa]">Mon–Fri · 9am–6pm ET</li>
            </ul>
            <div className="mt-5 flex items-center gap-2">
              <VisaIcon />
              <MastercardIcon />
              <CryptoIcon />
            </div>
            <p className="mt-2 text-[0.75rem] text-[#7a8089]">Secure card & crypto · rates by academic level</p>
          </div>
        </div>
        <div className="mt-8 flex flex-col gap-3 border-t border-white/10 pt-5 text-[0.75rem] text-[#7a8089] sm:mt-10 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:pt-6 sm:text-[0.82rem]">
          <span>© {year} Writers Axis All rights reserved.</span>
          <div className="flex gap-4">
            <FooterNavLink to="/policies">Policies</FooterNavLink>
            <FooterNavLink to="/privacy">Privacy</FooterNavLink>
            <FooterNavLink to="/terms">Terms</FooterNavLink>
          </div>
        </div>
      </div>
    </footer>
  );
}
