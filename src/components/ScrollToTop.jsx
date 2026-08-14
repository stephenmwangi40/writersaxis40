import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/**
 * Scrolls to top on every route change, or to a hash target when present.
 * Accounts for the sticky site header so section anchors land correctly.
 */
function headerOffset() {
  const header = document.querySelector(".site-header");
  if (header) return header.getBoundingClientRect().height || 72;
  return 72;
}

function scrollToHash(hash, behavior = "smooth") {
  if (!hash || hash === "#") {
    window.scrollTo({ top: 0, left: 0, behavior });
    return;
  }
  const id = decodeURIComponent(hash.replace(/^#/, ""));
  const el = document.getElementById(id);
  if (!el) {
    // Element may not be painted yet — retry once after layout
    requestAnimationFrame(() => {
      const retry = document.getElementById(id);
      if (retry) {
        const top = retry.getBoundingClientRect().top + window.scrollY - headerOffset() - 8;
        window.scrollTo({ top: Math.max(0, top), left: 0, behavior });
      } else {
        window.scrollTo({ top: 0, left: 0, behavior });
      }
    });
    return;
  }
  const top = el.getBoundingClientRect().top + window.scrollY - headerOffset() - 8;
  window.scrollTo({ top: Math.max(0, top), left: 0, behavior });
}

export default function ScrollToTop() {
  const { pathname, hash, key } = useLocation();

  useEffect(() => {
    // Prefer instant jump on hard navigations; smooth for in-page hashes
    const behavior = hash ? "smooth" : "auto";

    if (hash) {
      // Wait a tick so the destination page has mounted
      const t = window.setTimeout(() => scrollToHash(hash, "smooth"), 50);
      return () => clearTimeout(t);
    }

    // No hash → always top of page
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [pathname, hash, key]);

  return null;
}
