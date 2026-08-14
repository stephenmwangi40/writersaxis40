import { useState, useRef, useEffect, useCallback } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import Button from "../ui/Button";
import Logo from "../ui/Logo";

/**
 * Traffic-oriented nav:
 *  - Free tools (citations + plagiarism) front and center — high search intent
 *  - Services + Pricing + Order for conversion
 *  - Blog / FAQ / writers in secondary for SEO depth
 */

/** Always visible on lg+ */
const PRIMARY_NAV = [
  { to: "/services", label: "Services" },
  { to: "/samples", label: "Samples" },
  { to: "/pricing", label: "Pricing" },
];

/** Free tools — search magnets for organic traffic */
const TOOLS_NAV = [
  {
    to: "/citations",
    label: "Citation generator",
    desc: "APA, MLA, IEEE & more",
  },
  {
    to: "/plagiarism-checker",
    label: "Plagiarism checker",
    desc: "Free · no login",
  },
];

/** Secondary — “More” dropdown */
const MORE_NAV = [
  { to: "/process", label: "How it works" },
  { to: "/writers", label: "Writers" },
  { to: "/blogs", label: "Blog" },
  { to: "/faq", label: "FAQ" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

/** Mobile-only extras */
const MOBILE_EXTRA = [
  { to: "/login", label: "Log in" },
];

function Chevron({ open }) {
  return (
    <svg
      viewBox="0 0 12 12"
      className={`h-3 w-3 shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden
    >
      <path d="M2 4l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function navLinkClass({ isActive }) {
  return `header-nav-link ${isActive ? "is-active" : ""}`;
}

function toolsActive(pathname) {
  return TOOLS_NAV.some((t) => pathname === t.to || pathname.startsWith(t.to + "/"));
}

/** Desktop primary + Free tools + More */
function DesktopNav({
  toolsOpen,
  setToolsOpen,
  toolsRef,
  moreOpen,
  setMoreOpen,
  moreRef,
}) {
  const { pathname } = useLocation();
  const toolsIsActive = toolsActive(pathname);

  return (
    <nav className="header-nav-desktop" aria-label="Main">
      {PRIMARY_NAV.map((item) => (
        <NavLink key={item.to} to={item.to} className={navLinkClass}>
          {item.label}
        </NavLink>
      ))}

      {/* Free tools — high-intent traffic entry */}
      <div className="header-more" ref={toolsRef}>
        <button
          type="button"
          aria-expanded={toolsOpen}
          aria-haspopup="menu"
          onClick={() => {
            setToolsOpen((v) => !v);
            setMoreOpen(false);
          }}
          className={`header-nav-link header-more-btn header-tools-btn ${
            toolsOpen || toolsIsActive ? "is-active" : ""
          }`}
        >
          <span className="header-free-badge" aria-hidden>
            Free
          </span>
          Tools
          <Chevron open={toolsOpen} />
        </button>
        {toolsOpen && (
          <div className="header-more-menu header-tools-menu" role="menu">
            <p className="header-tools-heading">Free student tools</p>
            {TOOLS_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                role="menuitem"
                onClick={() => setToolsOpen(false)}
                className={({ isActive }) =>
                  `header-more-item header-tools-item ${isActive ? "is-active" : ""}`
                }
              >
                <span className="header-tools-item-label">{item.label}</span>
                <span className="header-tools-item-desc">{item.desc}</span>
              </NavLink>
            ))}
          </div>
        )}
      </div>

      <div className="header-more" ref={moreRef}>
        <button
          type="button"
          aria-expanded={moreOpen}
          aria-haspopup="menu"
          onClick={() => {
            setMoreOpen((v) => !v);
            setToolsOpen(false);
          }}
          className={`header-nav-link header-more-btn ${moreOpen ? "is-active" : ""}`}
        >
          More
          <Chevron open={moreOpen} />
        </button>
        {moreOpen && (
          <div className="header-more-menu" role="menu">
            {MORE_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                role="menuitem"
                onClick={() => setMoreOpen(false)}
                className={({ isActive }) =>
                  `header-more-item ${isActive ? "is-active" : ""}`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
}

/** Right-side actions (login, order, hamburger) */
function HeaderActions({ open, setOpen }) {
  return (
    <div className="header-actions">
      <Link to="/login" className="header-login">
        Log in
      </Link>
      <Button to="/order" size="sm" className="!px-3.5 sm:!px-4">
        Order Now
      </Button>
      <button
        type="button"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="header-burger"
      >
        <span className={`header-burger-bar ${open ? "bar-top" : ""}`} />
        <span className={`header-burger-bar ${open ? "bar-mid" : ""}`} />
        <span className={`header-burger-bar ${open ? "bar-bot" : ""}`} />
      </button>
    </div>
  );
}

/** Collapsible mobile panel — accordion dropdowns for Free tools & More */
function MobileMenu({ open, onClose }) {
  const [mobileToolsOpen, setMobileToolsOpen] = useState(true);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);
  const { pathname } = useLocation();
  const toolsIsActive = toolsActive(pathname);

  useEffect(() => {
    if (!open) {
      setMobileToolsOpen(true);
      setMobileMoreOpen(false);
    }
  }, [open]);

  if (!open) return null;

  return (
    <div className="header-mobile" id="mobile-nav">
      <div className="header-mobile-list">
        {/* Free tools dropdown */}
        <button
          type="button"
          className={`header-mobile-accordion ${mobileToolsOpen || toolsIsActive ? "is-open" : ""}`}
          aria-expanded={mobileToolsOpen}
          onClick={() => setMobileToolsOpen((v) => !v)}
        >
          <span className="header-mobile-accordion-label">
            <span className="header-free-badge" aria-hidden>
              Free
            </span>
            Tools
          </span>
          <Chevron open={mobileToolsOpen} />
        </button>
        {mobileToolsOpen && (
          <div className="header-mobile-accordion-panel" role="group" aria-label="Free tools">
            {TOOLS_NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={`header-mobile-link header-mobile-tool ${
                  pathname === item.to ? "is-active" : ""
                }`}
              >
                <span>{item.label}</span>
                <span className="header-mobile-tool-desc">{item.desc}</span>
              </Link>
            ))}
          </div>
        )}

        <div className="header-mobile-divider" role="separator" />

        {PRIMARY_NAV.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            onClick={onClose}
            className={`header-mobile-link ${pathname === item.to ? "is-active" : ""}`}
          >
            {item.label}
          </Link>
        ))}

        {/* More dropdown */}
        <button
          type="button"
          className={`header-mobile-accordion ${mobileMoreOpen ? "is-open" : ""}`}
          aria-expanded={mobileMoreOpen}
          onClick={() => setMobileMoreOpen((v) => !v)}
        >
          <span className="header-mobile-accordion-label">More</span>
          <Chevron open={mobileMoreOpen} />
        </button>
        {mobileMoreOpen && (
          <div className="header-mobile-accordion-panel" role="group" aria-label="More links">
            {MORE_NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={`header-mobile-link ${pathname === item.to ? "is-active" : ""}`}
              >
                {item.label}
              </Link>
            ))}
          </div>
        )}

        <div className="header-mobile-divider" role="separator" />

        {MOBILE_EXTRA.map((item) => (
          <Link key={item.to} to={item.to} onClick={onClose} className="header-mobile-link">
            {item.label}
          </Link>
        ))}
        <Link to="/order" onClick={onClose} className="header-mobile-cta">
          Order Now
        </Link>
      </div>
    </div>
  );
}

export default function Header() {
  const [open, setOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const moreRef = useRef(null);
  const toolsRef = useRef(null);

  const closeAll = useCallback(() => {
    setOpen(false);
    setMoreOpen(false);
    setToolsOpen(false);
  }, []);

  useEffect(() => {
    const onDoc = (e) => {
      if (moreRef.current && !moreRef.current.contains(e.target)) {
        setMoreOpen(false);
      }
      if (toolsRef.current && !toolsRef.current.contains(e.target)) {
        setToolsOpen(false);
      }
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) setOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  return (
    <header className="site-header">
      <div className="header-bar container-app">
        <Link to="/" className="header-brand" onClick={closeAll}>
          <Logo
            size={34}
            showWordmark
            wordmarkClass="hidden text-[1.1rem] sm:inline sm:text-[1.22rem]"
          />
        </Link>

        <DesktopNav
          toolsOpen={toolsOpen}
          setToolsOpen={setToolsOpen}
          toolsRef={toolsRef}
          moreOpen={moreOpen}
          setMoreOpen={setMoreOpen}
          moreRef={moreRef}
        />
        <HeaderActions open={open} setOpen={setOpen} />
      </div>

      <MobileMenu open={open} onClose={closeAll} />
    </header>
  );
}
