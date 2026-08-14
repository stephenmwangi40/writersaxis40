/**
 * Whop payment helpers (client-side).
 *
 * Configure in .env:
 *   VITE_WHOP_CHECKOUT_URL=https://whop.com/checkout/plan_XXXX   // static plan link (fallback)
 *   VITE_WHOP_COMPANY_ID=biz_XXXX                                 // optional, for docs/metadata
 *   VITE_WHOP_PLAN_ID=plan_XXXX                                   // optional embed plan id
 *
 * Server (Firebase Functions secrets / env):
 *   WHOP_API_KEY=...
 *   WHOP_COMPANY_ID=biz_...
 *   WHOP_PRODUCT_ID=prod_... or WHOP_ACCESS_PASS_ID=pass_...
 *
 * Flow:
 *  1. Try callable createWhopCheckout (dynamic amount + metadata.order_id)
 *  2. Fall back to static VITE_WHOP_CHECKOUT_URL with return query params
 */

import { getFunctions, httpsCallable } from "firebase/functions";
import { app } from "./firebase";

const CHECKOUT_URL = (import.meta.env.VITE_WHOP_CHECKOUT_URL || "").trim();
const COMPANY_ID = (import.meta.env.VITE_WHOP_COMPANY_ID || "").trim();
const PLAN_ID = (import.meta.env.VITE_WHOP_PLAN_ID || "").trim();

export function isWhopConfigured() {
  return Boolean(CHECKOUT_URL || COMPANY_ID || PLAN_ID);
}

export function getWhopConfig() {
  return {
    checkoutUrl: CHECKOUT_URL || null,
    companyId: COMPANY_ID || null,
    planId: PLAN_ID || null,
    configured: isWhopConfigured(),
  };
}

function returnUrl(orderId) {
  if (typeof window === "undefined") return "";
  const base = `${window.location.origin}/order/complete`;
  const q = new URLSearchParams();
  if (orderId) q.set("orderId", orderId);
  return `${base}?${q.toString()}`;
}

/**
 * Build a checkout URL for an order.
 * Prefers Cloud Function (dynamic price). Falls back to static plan link.
 */
export async function createWhopCheckoutSession({
  orderId,
  amount,
  currency = "usd",
  email,
  title,
  payMethod = "card",
}) {
  const ret = returnUrl(orderId);
  const amountNum = Math.max(0.5, Number(amount) || 0);

  // 1) Server-side dynamic checkout (recommended)
  try {
    const functions = getFunctions(app);
    const create = httpsCallable(functions, "createWhopCheckout");
    const res = await create({
      orderId,
      amount: amountNum,
      currency,
      email: email || undefined,
      title: title || undefined,
      payMethod,
      returnUrl: ret,
    });
    const data = res?.data || {};
    if (data.purchaseUrl || data.checkoutUrl || data.sessionId) {
      return {
        ok: true,
        source: "api",
        purchaseUrl: data.purchaseUrl || data.checkoutUrl || null,
        sessionId: data.sessionId || null,
        planId: data.planId || PLAN_ID || null,
        returnUrl: ret,
      };
    }
  } catch (err) {
    // Function missing or not deployed — fall through to static link
    console.warn("[whop] createWhopCheckout unavailable:", err?.message || err);
  }

  // 2) Static checkout link from env
  if (CHECKOUT_URL) {
    try {
      const u = new URL(CHECKOUT_URL);
      u.searchParams.set("return_url", ret);
      if (orderId) u.searchParams.set("order_id", orderId);
      if (email) u.searchParams.set("email", email);
      // Hint amount for merchant reconciliation (Whop may ignore client amount on fixed plans)
      u.searchParams.set("amount", String(amountNum));
      return {
        ok: true,
        source: "static",
        purchaseUrl: u.toString(),
        sessionId: null,
        planId: PLAN_ID || null,
        returnUrl: ret,
      };
    } catch {
      return {
        ok: true,
        source: "static",
        purchaseUrl: CHECKOUT_URL,
        sessionId: null,
        planId: PLAN_ID || null,
        returnUrl: ret,
      };
    }
  }

  return {
    ok: false,
    error:
      "Whop is not configured. Set VITE_WHOP_CHECKOUT_URL in .env, or deploy createWhopCheckout with WHOP_API_KEY.",
    returnUrl: ret,
  };
}

/** Open Whop checkout (new tab) or navigate same window */
export function openWhopCheckout(purchaseUrl, { sameWindow = false } = {}) {
  if (!purchaseUrl) return false;
  if (sameWindow) {
    window.location.href = purchaseUrl;
    return true;
  }
  const w = window.open(purchaseUrl, "_blank", "noopener,noreferrer");
  if (!w) {
    window.location.href = purchaseUrl;
  }
  return true;
}

/** Parse return URL status from Whop redirect */
export function parseWhopReturnParams(search) {
  const params = new URLSearchParams(search || "");
  return {
    orderId: params.get("orderId") || params.get("order_id") || "",
    status: (params.get("status") || "").toLowerCase(),
    paymentId: params.get("payment_id") || params.get("paymentId") || "",
  };
}
