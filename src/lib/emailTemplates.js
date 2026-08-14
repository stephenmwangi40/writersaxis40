/**
 * HTML email templates for Writers Axis notifications.
 */

const BRAND = {
  name: "Writers Axis",
  color: "#007BFF",
  gold: "#D4A017",
  ink: "#0f172a",
  slate: "#64748b",
  bg: "#f1f5f9",
  white: "#ffffff",
  success: "#16a34a",
  danger: "#dc2626",
};

function wrap(title, bodyHtml, footerNote = "") {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta http-equiv="x-ua-compatible" content="ie=edge" />
  <title>${escapeHtml(title)}</title>
  <!--[if mso]>
  <style type="text/css">
    body, table, td { font-family: Arial, Helvetica, sans-serif !important; }
  </style>
  <![endif]-->
</head>
<body style="margin:0;padding:0;background:${BRAND.bg};font-family:Segoe UI,Roboto,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;">
  <div style="display:none;max-height:0;overflow:hidden;mso-hide:all;">
    ${escapeHtml(title)}
  </div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:${BRAND.bg};padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;background:${BRAND.white};border-radius:16px;overflow:hidden;border:1px solid #e2e8f0;box-shadow:0 4px 24px rgba(15,23,42,0.06);">
          <tr>
            <td style="background:linear-gradient(135deg,${BRAND.color} 0%,#0056b3 100%);padding:22px 28px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"><tr>
                <td style="vertical-align:middle;">
                  <span style="display:inline-block;width:40px;height:40px;line-height:40px;text-align:center;background:rgba(255,255,255,0.22);border-radius:10px;color:#fff;font-weight:700;font-size:14px;">WA</span>
                  <span style="color:#fff;font-weight:600;font-size:18px;margin-left:12px;vertical-align:middle;letter-spacing:-0.01em;">${BRAND.name}</span>
                </td>
              </tr></table>
            </td>
          </tr>
          <tr>
            <td style="padding:28px 28px 8px;">
              <h1 style="margin:0 0 16px;font-size:20px;line-height:1.35;color:${BRAND.ink};font-weight:700;">${escapeHtml(title)}</h1>
              ${bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="padding:16px 28px 28px;border-top:1px solid #e2e8f0;">
              <p style="margin:0;font-size:12px;color:${BRAND.slate};line-height:1.55;">
                ${footerNote || "You received this because you have an account with Writers Axis"}
              </p>
              <p style="margin:10px 0 0;font-size:11px;color:#94a3b8;line-height:1.5;">
                This is an automated message. For help, reply to this email or use live chat on the site.
              </p>
            </td>
          </tr>
        </table>
        <p style="margin:16px 0 0;font-size:11px;color:#94a3b8;text-align:center;">
          &copy; ${new Date().getFullYear()} ${BRAND.name}
        </p>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function escapeHtml(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function row(label, value) {
  if (value == null || value === "") return "";
  return `<tr>
    <td style="padding:6px 0;font-size:13px;color:${BRAND.slate};width:120px;vertical-align:top;">${escapeHtml(label)}</td>
    <td style="padding:6px 0;font-size:13px;color:${BRAND.ink};">${escapeHtml(String(value))}</td>
  </tr>`;
}

function metaTable(meta = {}) {
  const keys = Object.keys(meta || {}).filter((k) => meta[k] != null && meta[k] !== "");
  if (!keys.length) return "";
  return `<table role="presentation" style="width:100%;margin-top:16px;border-collapse:collapse;">
    ${keys.map((k) => row(k, meta[k])).join("")}
  </table>`;
}

function badge(label, color = BRAND.color) {
  return `<span style="display:inline-block;padding:4px 10px;border-radius:999px;background:${color}18;color:${color};font-size:11px;font-weight:700;letter-spacing:0.04em;text-transform:uppercase;">${escapeHtml(label)}</span>`;
}

const TYPE_META = {
  order: { label: "New order", accent: BRAND.color },
  message: { label: "Message", accent: "#7c3aed" },
  revision: { label: "Revision", accent: "#ea580c" },
  contact: { label: "Contact form", accent: "#0891b2" },
  support: { label: "Support ticket", accent: "#ca8a04" },
  review: { label: "Review", accent: BRAND.gold },
  security: { label: "Security", accent: BRAND.danger },
  "2fa": { label: "Two-factor code", accent: BRAND.danger },
};

/**
 * Build a notification email from type + content.
 * Returns { subject, html, text }
 */
export function buildNotificationEmail({ type, subject, message, meta = {} }) {
  const t = TYPE_META[type] || { label: type || "Notice", accent: BRAND.color };
  const fullSubject = `[Writers Axis] ${subject}`;

  const bodyHtml = `
    <div style="margin:12px 0 20px;">${badge(t.label, t.accent)}</div>
    <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:${BRAND.ink};white-space:pre-wrap;">${escapeHtml(message)}</p>
    ${metaTable(meta)}
    <p style="margin:24px 0 0;">
      <a href="${meta.dashboardUrl || siteBaseUrl() + "/writer"}"
         style="display:inline-block;background:${BRAND.color};color:#fff;text-decoration:none;font-weight:600;font-size:14px;padding:12px 20px;border-radius:10px;">
        Open writer desk
      </a>
    </p>
  `;

  const html = wrap(subject, bodyHtml);
  const text = [
    subject,
    "",
    message,
    "",
    ...Object.entries(meta || {}).map(([k, v]) => `${k}: ${v}`),
    "",
    "Open writer desk to respond.",
  ].join("\n");

  return { subject: fullSubject, html, text };
}

/** Dedicated 2FA / security code email */
export function build2FAEmail({ code, expiresMinutes = 10 }) {
  const subject = `[Writers Axis] Your admin verification code: ${code}`;
  const bodyHtml = `
    <div style="margin:12px 0 20px;">${badge("Two-factor authentication", BRAND.danger)}</div>
    <p style="margin:0 0 12px;font-size:15px;line-height:1.6;color:${BRAND.ink};">
      Use this one-time code to finish signing in to the <strong>Writer Desk</strong>.
    </p>
    <div style="margin:20px 0;padding:20px;text-align:center;background:${BRAND.bg};border-radius:12px;border:1px dashed #cbd5e1;">
      <div style="font-size:32px;letter-spacing:0.35em;font-weight:700;color:${BRAND.ink};font-family:Consolas,Monaco,monospace;">${escapeHtml(code)}</div>
      <div style="margin-top:8px;font-size:12px;color:${BRAND.slate};">Expires in ${expiresMinutes} minutes</div>
    </div>
    <p style="margin:0;font-size:13px;color:${BRAND.slate};line-height:1.5;">
      If you did not try to sign in, change your password immediately and contact support.
      Never share this code with anyone.
    </p>
  `;
  const html = wrap("Admin verification code", bodyHtml, "Security message for your Writers Axis admin account.");
  const text = `
WRITERS AXIS — Admin verification
====================================

Your one-time verification code:

    ${code}

Expires in ${expiresMinutes} minutes.

Use this code to finish signing in to the Writer Desk.
If you did not try to sign in, secure your account immediately.
Never share this code with anyone.
`.trim();
  return { subject, html, text };
}

export function buildOrderEmail({ order, customer }) {
  return buildNotificationEmail({
    type: "order",
    subject: `New order: ${order?.title || order?.id}`,
    message: `A new writing order was placed and is waiting on the desk.`,
    meta: {
      Order: order?.id,
      Title: order?.title,
      Customer: customer?.name || order?.customerId,
      Email: customer?.email,
      Words: order?.words,
      Price: order?.price != null ? `$${Number(order.price).toFixed(2)}` : undefined,
      Deadline: order?.deadline,
    },
  });
}


/** Welcome / login credentials email (customer) */

/** Public site URL for email links (dashboard, pay, login) */
function siteBaseUrl() {
  // Prefer explicit public URL in production emails, then browser origin
  try {
    const envUrl =
      typeof import.meta !== "undefined" && import.meta.env?.VITE_SITE_URL
        ? String(import.meta.env.VITE_SITE_URL).replace(/\/$/, "")
        : "";
    if (envUrl) return envUrl;
  } catch {}
  try {
    if (typeof window !== "undefined" && window.location?.origin) {
      return window.location.origin;
    }
  } catch {}
  return "https://writersaxis.com";
}

function ctaButton(href, label, bg) {
  const color = bg || BRAND.color;
  return `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:12px 22px;background:${color};color:#ffffff;border-radius:10px;font-weight:600;font-size:14px;line-height:1.2;text-decoration:none;mso-padding-alt:0;">
  <!--[if mso]><i style="letter-spacing:22px;mso-font-width:-100%;mso-text-raise:21pt">&nbsp;</i><![endif]-->
  <span style="color:#ffffff;text-decoration:none;">${escapeHtml(label)}</span>
  <!--[if mso]><i style="letter-spacing:22px;mso-font-width:-100%">&nbsp;</i><![endif]-->
</a>`;
}


/**
 * First email a new customer receives after ordering as a guest.
 * Keep it short: company line + email + password + login link only.
 */
export function buildWelcomeCredentialsEmail({ email, password, siteName = BRAND.name }) {
  const base = siteBaseUrl();
  const loginUrl = `${base}/login`;
  const subject = `Your ${siteName} login — email & password`;
  const bodyHtml = `
    <p style="margin:0 0 14px;font-size:15px;line-height:1.6;color:${BRAND.ink};">
      Hello — welcome to <strong>${escapeHtml(siteName)}</strong>, a professional writing desk for research, academic, and business briefs.
    </p>
    <p style="margin:0 0 8px;font-size:15px;line-height:1.6;color:${BRAND.ink};">
      Your client account is ready. Use these details to open your dashboard (orders, messages, and files):
    </p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:16px 0 20px;background:${BRAND.bg};border-radius:12px;border:1px solid #e2e8f0;">
      <tr><td style="padding:18px 20px;">
        <p style="margin:0 0 12px;font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:${BRAND.slate};font-weight:600;">Your login</p>
        <p style="margin:0 0 10px;font-size:15px;color:${BRAND.ink};"><strong style="display:inline-block;min-width:88px;">Email</strong> ${escapeHtml(email)}</p>
        <p style="margin:0;font-size:15px;color:${BRAND.ink};font-family:Consolas,Monaco,monospace;"><strong style="display:inline-block;min-width:88px;font-family:Segoe UI,Roboto,Helvetica,Arial,sans-serif;">Password</strong> ${escapeHtml(password)}</p>
      </td></tr>
    </table>
    <p style="margin:0 0 16px;">
      ${ctaButton(loginUrl, "Log in to your dashboard", BRAND.color)}
    </p>
    <p style="margin:0;font-size:13px;line-height:1.55;color:${BRAND.slate};">
      You can change this password anytime under <strong>Profile</strong> after login, or use
      <a href="${escapeHtml(base)}/forgot-password" style="color:${BRAND.color};">Forgot password</a>.
    </p>
  `;
  const footer = `${siteName} · Professional writers matched to your brief. This is your account email — keep it private.`;
  const html = wrap(subject, bodyHtml, footer);
  const textBody = `Welcome to ${siteName} — professional writing for research, academic, and business briefs.

Your login:
Email: ${email}
Password: ${password}

Log in: ${loginUrl}
Forgot password: ${base}/forgot-password

Keep this email private. Change your password anytime under Profile after you sign in.`;
  return { subject, html, text: textBody };
}

/** Order placed confirmation for customer — clickable pay buttons */
export function buildCustomerOrderPlacedEmail({
  order,
  customerEmail,
  siteName = BRAND.name,
  managerName = "Client Success",
  payCardUrl,
  payOtherUrl,
}) {
  const base = siteBaseUrl();
  const orderId = order?.id || "—";
  const title = order?.title || order?.type || "order";
  const price =
    order?.price != null ? `$${Number(order.price).toFixed(2)}` : "TBD";
  const dashUrl = `${base}/dashboard`;
  const orderUrl = `${base}/dashboard`;
  const cardUrl = payCardUrl || `${base}/order`;
  const otherUrl = payOtherUrl || `${base}/order`;
  const subject = `You placed order #${orderId} at ${siteName}`;
  const bodyHtml = `
    <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:${BRAND.ink};">Dear Customer,</p>
    <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:${BRAND.ink};">
      You placed your <strong>${escapeHtml(String(title))}</strong> order <strong>#${escapeHtml(String(orderId))}</strong> at <strong>${escapeHtml(siteName)}</strong>.
    </p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 20px;background:${BRAND.bg};border-radius:12px;border:1px solid #e2e8f0;">
      <tr><td style="padding:16px 18px;">
        <p style="margin:0 0 8px;font-size:13px;color:${BRAND.slate};">Order summary</p>
        <p style="margin:0 0 6px;font-size:14px;color:${BRAND.ink};"><strong>ID:</strong> ${escapeHtml(String(orderId))}</p>
        <p style="margin:0 0 6px;font-size:14px;color:${BRAND.ink};"><strong>Title:</strong> ${escapeHtml(String(title))}</p>
        ${order?.words != null ? `<p style="margin:0 0 6px;font-size:14px;color:${BRAND.ink};"><strong>Length:</strong> ${escapeHtml(String(order.words))} words</p>` : ""}
        ${order?.deadline ? `<p style="margin:0 0 6px;font-size:14px;color:${BRAND.ink};"><strong>Deadline:</strong> ${escapeHtml(String(order.deadline))}</p>` : ""}
        <p style="margin:0;font-size:15px;color:${BRAND.ink};"><strong>Estimated total:</strong> ${escapeHtml(price)}</p>
      </td></tr>
    </table>
    <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:${BRAND.ink};">
      Our writers will review the brief. If we need anything else, we will contact you right away.
    </p>
    <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:${BRAND.ink};">
      Complete payment to start work on your brief. Use the button below to pay securely.
    </p>
    <p style="margin:0 0 20px;">
      ${ctaButton(cardUrl, "Pay Now", BRAND.color)}
    </p>
    <p style="margin:0 0 12px;font-size:13px;line-height:1.5;color:${BRAND.slate};">
      Card (Visa, Mastercard, Amex) or other methods via your dashboard · funds held until you approve delivery.
    </p>
    <p style="margin:0 0 20px;">
      ${ctaButton(dashUrl, "Open your dashboard", BRAND.ink)}
    </p>
    <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:${BRAND.slate};">
      We appreciate your trust. If you have any questions, reply to this email — we are happy to help.
    </p>
    <p style="margin:0;font-size:15px;line-height:1.6;color:${BRAND.ink};">
      Thank you for choosing ${escapeHtml(siteName)}!<br/><br/>
      All the best,<br/>
      <strong>${escapeHtml(managerName)}</strong><br/>
      Client manager<br/>
      ${escapeHtml(siteName)}
    </p>
  `;
  const footer = `This email was sent by ${siteName}. Add us to your address book for order notifications.`;
  const html = wrap(subject, bodyHtml, footer);
  const textBody = `Dear Customer,

You placed your ${title} order #${orderId} at ${siteName}.
Estimated total: ${price}

Pay Now: ${cardUrl}
Dashboard: ${dashUrl}

All the best,
${managerName}
Client manager
${siteName}`;
  return { subject, html, text: textBody };
}

/**
 * Reference HTML for Firebase Console → Authentication → Templates → Password reset.
 * Paste the body into the Firebase template editor. Use these variables:
 *   %LINK%  %EMAIL%  %APP_NAME%  %DISPLAY_NAME%
 * Or use action links that land on /reset-password (continue URL).
 */
export function buildPasswordResetEmailReference({ email = "%EMAIL%", link = "%LINK%" } = {}) {
  const subject = "Reset your Writers Axis password";
  const bodyHtml = `
    <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:${BRAND.ink};">
      Hello,
    </p>
    <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:${BRAND.ink};">
      Follow this link to reset the password for your
      <strong>${escapeHtml(email)}</strong> account on Writers Axis.
    </p>
    <p style="margin:0 0 20px;">
      ${ctaButton(link, "Reset password", BRAND.color)}
    </p>
    <p style="margin:0 0 12px;font-size:13px;line-height:1.55;color:${BRAND.slate};word-break:break-all;">
      Or copy and paste this URL into your browser:<br/>
      <a href="${escapeHtml(link)}" style="color:${BRAND.color};">${escapeHtml(link)}</a>
    </p>
    <p style="margin:0;font-size:14px;line-height:1.6;color:${BRAND.slate};">
      If you didn’t ask to reset your password, you can ignore this email.
    </p>
    <p style="margin:20px 0 0;font-size:15px;line-height:1.6;color:${BRAND.ink};">
      Thanks,<br/>
      <strong>The Writers Axis team</strong>
    </p>
  `;
  const footer = "You received this because a password reset was requested for your Writers Axis account.";
  return { subject, html: wrap(subject, bodyHtml, footer) };
}
