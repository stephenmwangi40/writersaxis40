/**
 * Notifications helper — sends email via EmailJS (free, client-side, no
 * billing account needed anywhere) using the writersaxis1@gmail.com inbox
 * as the connected sending account.
 *
 * Why not straight SMTP? Sending raw SMTP (nodemailer) requires a server,
 * and on Firebase that means Cloud Functions — which Google only runs on
 * the paid "Blaze" plan (a card must be on file even if usage stays free).
 * EmailJS avoids that entirely: it runs from the browser, connects to your
 * Gmail account on their free tier, and needs no Firebase billing upgrade.
 *
 * Setup (one-time, ~5 minutes, no card required):
 *   1. Create a free account at https://dashboard.emailjs.com
 *   2. Email Services → Add Service → Gmail → connect writersaxis1@gmail.com
 *      → copy the Service ID
 *   3. Email Templates → Create Template with fields:
 *        To Email:  {{to_email}}   From Name: {{from_name}}
 *        Reply To:  {{reply_to}}   Subject:   {{subject}}
 *        Content (HTML mode): {{{html_body}}}   ← triple braces, unescaped
 *      → copy the Template ID
 *   4. Account → API Keys → copy the Public Key
 *   5. Put the three IDs in the root .env:
 *        VITE_EMAILJS_SERVICE_ID=service_xxxxxxx
 *        VITE_EMAILJS_TEMPLATE_ID=template_xxxxxxx
 *        VITE_EMAILJS_PUBLIC_KEY=xxxxxxxxxxxxxxx
 *      Restart `npm run dev` after saving.
 *
 * A "sendEmail" Firebase Cloud Function (functions/src/index.js) is also
 * kept in this project as an SMTP-based fallback for later, in case you
 * ever upgrade to Firebase's Blaze plan — it is tried automatically if
 * EmailJS isn't configured, but is not required for this to work.
 */

import { getFunctions, httpsCallable } from "firebase/functions";
import { app } from "./firebase";
import { createDoc, cols } from "./db";
import {
  buildNotificationEmail,
  build2FAEmail,
  buildWelcomeCredentialsEmail,
  buildCustomerOrderPlacedEmail,
} from "./emailTemplates";

export const ADMIN_NOTIFY_EMAIL = "writersaxis1@gmail.com";

/**
 * Low-level send. Prefers EmailJS (free, no backend). Falls back to the
 * "sendEmail" Cloud Function only if EmailJS isn't configured (useful if
 * you later move to Firebase Blaze and prefer raw SMTP).
 *
 * @param {object} opts
 * @param {string} opts.subject
 * @param {string} [opts.html]
 * @param {string} [opts.text]
 * @param {string} [opts.to]       Primary recipient (customer or admin)
 * @param {string} [opts.replyTo]
 * @param {object} [opts.fields]   Extra template params
 */
/**
 * Low-level send.
 * - useEmailJS: true  → EmailJS only (used exclusively for 2FA codes)
 * - useEmailJS: false → SMTP via Cloud Function (all other mail)
 */
async function sendEmail({ subject, html, text, replyTo, to, fields = {}, useEmailJS = false }) {
  const recipient = String(
    to || fields.to_email || fields.customer_email || ADMIN_NOTIFY_EMAIL || ""
  ).trim();
  const plain = text || stripHtml(html) || subject;
  const fromName = "Writers Axis";

  // ── EmailJS — ONLY for 2FA (client-side, free tier) ───────────────────
  if (useEmailJS) {
    const ejService = import.meta.env.VITE_EMAILJS_SERVICE_ID;
    const ejTemplate = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
    const ejKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

    if (ejService && ejTemplate && ejKey) {
      try {
        const template_params = {
          to_email: recipient,
          from_name: fromName,
          reply_to: replyTo || ADMIN_NOTIFY_EMAIL,
          subject: subject || "Writers Axis notification",
          html_body: html || `<pre style="font-family:sans-serif;white-space:pre-wrap;">${escapeForHtml(plain)}</pre>`,
          message: plain,
          ...fields,
          to_email: recipient,
        };

        const res = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            service_id: ejService,
            template_id: ejTemplate,
            user_id: ejKey,
            template_params,
          }),
        });

        if (res.ok) {
          return { sent: true, provider: "emailjs", to: recipient };
        }
        const errText = await res.text().catch(() => "");
        console.warn("[notify] EmailJS failed", res.status, errText);
      } catch (e) {
        console.warn("[notify] EmailJS error", e);
      }
    } else {
      console.info(
        "[notify] EmailJS not configured for 2FA — set VITE_EMAILJS_SERVICE_ID / VITE_EMAILJS_TEMPLATE_ID / VITE_EMAILJS_PUBLIC_KEY in .env."
      );
    }
    // If EmailJS fails for 2FA, still try SMTP as last resort
  }

  // ── SMTP via Cloud Function (primary path for all non-2FA mail) ───────
  try {
    const functions = getFunctions(app);
    const send = httpsCallable(functions, "sendEmail");
    const res = await send({
      to: recipient,
      subject: subject || "Writers Axis notification",
      html: html || undefined,
      text: plain,
      replyTo: replyTo || ADMIN_NOTIFY_EMAIL,
      fromName,
    });
    const data = res?.data || {};
    if (data.sent) {
      return { sent: true, provider: "smtp", to: recipient };
    }
    return { sent: false, provider: "smtp", to: recipient, data };
  } catch (e) {
    console.warn("[notify] SMTP Cloud Function unavailable.", e?.message || e);
    return { sent: false, reason: "no_provider", to: recipient };
  }
}


function stripHtml(html) {
  if (!html) return "";
  return String(html)
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n\n")
    .replace(/<\/div>/gi, "\n")
    .replace(/<\/h[1-6]>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function escapeForHtml(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function notifyAdmin({ type, subject, message, meta = {} }) {
  const payload = {
    type,
    subject,
    message,
    meta,
    to: ADMIN_NOTIFY_EMAIL,
    read: false,
    createdAt: new Date().toISOString(),
  };

  try {
    const id = "n" + Date.now() + Math.random().toString(36).slice(2, 7);
    await createDoc(cols.notifications, { ...payload, id }, id);
  } catch (e) {
    console.warn("notify store failed", e);
  }

  const email = buildNotificationEmail({ type, subject, message, meta });
  await sendEmail({
    subject: email.subject,
    html: email.html,
    text: email.text,
    to: ADMIN_NOTIFY_EMAIL,
    replyTo: meta.email || ADMIN_NOTIFY_EMAIL,
    fields: { notification_type: type || "notice" },
  });

  return payload;
}

export async function send2FACodeEmail(code, expiresMinutes = 10) {
  const email = build2FAEmail({ code, expiresMinutes });

  try {
    const id = "n2fa" + Date.now();
    await createDoc(
      cols.notifications,
      {
        id,
        type: "2fa",
        subject: "Admin 2FA code issued",
        message: "A login verification code was sent to the admin email.",
        meta: { expiresMinutes },
        to: ADMIN_NOTIFY_EMAIL,
        read: false,
        createdAt: new Date().toISOString(),
      },
      id
    );
  } catch (e) {
    console.warn("2fa notify store failed", e);
  }

  return sendEmail({
    subject: email.subject,
    html: email.html,
    text: email.text,
    to: ADMIN_NOTIFY_EMAIL,
    replyTo: ADMIN_NOTIFY_EMAIL,
    useEmailJS: true, // 2FA exclusively via EmailJS
    fields: {
      code: String(code),
      expires: `${expiresMinutes} minutes`,
      notification_type: "2fa",
    },
  });
}

/** Welcome credentials → customer inbox */
export async function sendWelcomeCredentialsEmail({ email, password, siteName }) {
  const built = buildWelcomeCredentialsEmail({ email, password, siteName });
  return sendEmail({
    subject: built.subject,
    html: built.html,
    text: built.text,
    to: email,
    replyTo: ADMIN_NOTIFY_EMAIL,
    fields: {
      notification_type: "welcome",
      customer_email: email,
    },
  });
}

/** Order placed confirmation → customer inbox */
export async function sendCustomerOrderPlacedEmail({
  order,
  customerEmail,
  siteName,
  managerName,
  payCardUrl,
  payOtherUrl,
}) {
  const built = buildCustomerOrderPlacedEmail({
    order,
    customerEmail,
    siteName,
    managerName,
    payCardUrl,
    payOtherUrl,
  });
  return sendEmail({
    subject: built.subject,
    html: built.html,
    text: built.text,
    to: customerEmail,
    replyTo: ADMIN_NOTIFY_EMAIL,
    fields: {
      notification_type: "order_placed",
      customer_email: customerEmail,
      order_id: order?.id || "",
    },
  });
}
