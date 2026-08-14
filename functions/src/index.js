/**
 * Writers Axis Cloud Functions
 *
 * Deploy with:  cd functions && npm install && firebase deploy --only functions
 *
 * These run on Google's servers and can:
 *  - react to Firestore writes (onCreate / onUpdate)
 *  - send emails, push notifications, etc.
 *  - enforce business logic that must not live in the browser
 */

const { onDocumentCreated, onDocumentUpdated } = require("firebase-functions/v2/firestore");
const { onCall, onRequest, HttpsError } = require("firebase-functions/v2/https");
const crypto = require("crypto");
const nodemailer = require("nodemailer");
const { initializeApp } = require("firebase-admin/app");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");
const { getAuth } = require("firebase-admin/auth");

initializeApp();
const db = getFirestore();

/**
 * SMTP transporter (Gmail) — configured via functions/.env in the emulator,
 * or via `firebase functions:secrets:set` in production. Credentials never
 * touch the client bundle.
 *   SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS, ADMIN_EMAIL
 */
let _transporter = null;
function getTransporter() {
  if (_transporter) return _transporter;
  const host = process.env.SMTP_HOST || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT || 465);
  const secure = String(process.env.SMTP_SECURE ?? "true") === "true";
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!user || !pass) {
    throw new HttpsError(
      "failed-precondition",
      "SMTP_USER / SMTP_PASS are not configured on the server."
    );
  }

  _transporter = nodemailer.createTransport({
    host,
    port,
    secure, // true for port 465, false for 587/25
    auth: { user, pass },
  });
  return _transporter;
}

/**
 * Callable: send an email through our own SMTP (Gmail) account.
 * Client: httpsCallable(functions, "sendEmail")({ to, subject, html, text, replyTo })
 */
exports.sendEmail = onCall(
  { cors: true, maxInstances: 20 },
  async (request) => {
    const { to, subject, html, text, replyTo, fromName } = request.data || {};

    if (!to || !subject || (!html && !text)) {
      throw new HttpsError(
        "invalid-argument",
        "to, subject, and html or text are required."
      );
    }

    const transporter = getTransporter();
    const senderName = fromName || process.env.MAIL_FROM_NAME || "Writers Axis";
    const fromAddress = process.env.SMTP_USER;

    try {
      const info = await transporter.sendMail({
        from: `"${senderName}" <${fromAddress}>`,
        to,
        subject,
        html: html || undefined,
        text: text || (html ? undefined : ""),
        replyTo: replyTo || process.env.ADMIN_EMAIL || fromAddress,
      });
      return { sent: true, messageId: info.messageId || null };
    } catch (err) {
      console.error("[sendEmail] SMTP send failed", err);
      throw new HttpsError("internal", err?.message || "Failed to send email.");
    }
  }
);

/**
 * When a new order is created by a customer, stamp it with assigned status
 * and a server timestamp. (Client already sets status; this is a safety net.)
 */
exports.onOrderCreated = onDocumentCreated("orders/{orderId}", async (event) => {
  const data = event.data?.data();
  if (!data) return;
  if (!data.status) {
    await event.data.ref.update({
      status: "assigned",
      updatedAt: FieldValue.serverTimestamp(),
    });
  }
  // Future: send email / Slack notification to admin
  console.log(`New order ${event.params.orderId}: ${data.title}`);
});

/**
 * When an order status changes to "delivered", create a payment release record
 * if one does not already exist.
 */
exports.onOrderStatusChange = onDocumentUpdated("orders/{orderId}", async (event) => {
  const before = event.data.before.data();
  const after = event.data.after.data();
  if (before.status === after.status) return;

  if (after.status === "delivered" && before.status !== "delivered") {
    const paymentsSnap = await db
      .collection("payments")
      .where("orderId", "==", event.params.orderId)
      .limit(1)
      .get();

    if (paymentsSnap.empty) {
      await db.collection("payments").add({
        orderId: event.params.orderId,
        customerId: after.customerId,
        amount: after.price || 0,
        status: "held",
        method: "card",
        date: new Date().toISOString().slice(0, 10),
        createdAt: FieldValue.serverTimestamp(),
      });
    }
  }
});

/**
 * Callable: admin can change a customer's role (future multi-writer support)
 */
exports.setUserRole = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "Must be signed in");
  }
  const caller = await db.collection("users").doc(request.auth.uid).get();
  if (!caller.exists || caller.data().role !== "admin") {
    throw new HttpsError("permission-denied", "Admin only");
  }
  const { uid, role } = request.data;
  if (!uid || !["customer", "writer", "admin"].includes(role)) {
    throw new HttpsError("invalid-argument", "Invalid uid or role");
  }
  await db.collection("users").doc(uid).update({ role });
  return { ok: true };
});

/**
 * Callable: create a Whop checkout session for a dynamic order amount.
 * Secrets / env (set in Firebase Functions config or .env for emulator):
 *   WHOP_API_KEY
 *   WHOP_COMPANY_ID
 *   WHOP_PRODUCT_ID or WHOP_ACCESS_PASS_ID (optional for plans.create)
 *
 * Client: httpsCallable(functions, "createWhopCheckout")({ orderId, amount, returnUrl, ... })
 */
exports.createWhopCheckout = onCall(
  {
    cors: true,
    maxInstances: 20,
  },
  async (request) => {
    const apiKey = process.env.WHOP_API_KEY || process.env.WHOP_API_KEY_SECRET;
    const companyId = process.env.WHOP_COMPANY_ID || "";
    const productId =
      process.env.WHOP_PRODUCT_ID ||
      process.env.WHOP_ACCESS_PASS_ID ||
      "";

    if (!apiKey) {
      throw new HttpsError(
        "failed-precondition",
        "WHOP_API_KEY is not configured on the server."
      );
    }

    const {
      orderId,
      amount,
      currency = "usd",
      email,
      title,
      payMethod,
      returnUrl,
    } = request.data || {};

    const price = Number(amount);
    if (!(price > 0)) {
      throw new HttpsError("invalid-argument", "amount must be a positive number");
    }

    const metadata = {
      order_id: orderId || "",
      title: title || "",
      email: email || "",
      pay_method: payMethod || "card",
    };

    // Prefer checkout_configurations (supports inline plan + metadata)
    const body = {
      currency: String(currency || "usd").toLowerCase(),
      metadata,
      redirect_url: returnUrl || undefined,
      plan: {
        initial_price: price,
        plan_type: "one_time",
        currency: String(currency || "usd").toLowerCase(),
      },
    };
    if (companyId) {
      body.company_id = companyId;
      body.plan.company_id = companyId;
    }

    const res = await fetch("https://api.whop.com/api/v1/checkout_configurations", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(body),
    });

    const text = await res.text();
    let json = {};
    try {
      json = text ? JSON.parse(text) : {};
    } catch {
      json = { raw: text };
    }

    if (!res.ok) {
      console.error("Whop checkout_configurations error", res.status, text);
      // Fallback: try plans.create when product id is known
      if (companyId && productId) {
        const planRes = await fetch("https://api.whop.com/api/v1/plans", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            company_id: companyId,
            product_id: productId,
            access_pass_id: productId,
            initial_price: price,
            plan_type: "one_time",
            currency: String(currency || "usd").toLowerCase(),
            metadata,
          }),
        });
        const planText = await planRes.text();
        let planJson = {};
        try {
          planJson = planText ? JSON.parse(planText) : {};
        } catch {
          planJson = { raw: planText };
        }
        if (!planRes.ok) {
          throw new HttpsError(
            "internal",
            planJson?.error?.message ||
              planJson?.message ||
              `Whop API error ${planRes.status}`
          );
        }
        const purchaseUrl =
          planJson.purchase_url ||
          (planJson.id ? `https://whop.com/checkout/${planJson.id}` : null);
        return {
          sessionId: planJson.id || null,
          planId: planJson.id || null,
          purchaseUrl,
          checkoutUrl: purchaseUrl,
        };
      }
      throw new HttpsError(
        "internal",
        json?.error?.message || json?.message || `Whop API error ${res.status}`
      );
    }

    const planId = json.plan?.id || json.plan_id || null;
    const purchaseUrl =
      json.purchase_url ||
      (planId ? `https://whop.com/checkout/${planId}` : null) ||
      (json.id ? `https://whop.com/checkout/${json.id}` : null);

    // Persist session on order when possible
    if (orderId) {
      try {
        await db
          .collection("orders")
          .doc(String(orderId))
          .set(
            {
              whopSessionId: json.id || null,
              whopPlanId: planId,
              paymentStatus: "checkout_started",
              updatedAt: FieldValue.serverTimestamp(),
            },
            { merge: true }
          );
      } catch (e) {
        console.warn("Could not stamp order with Whop session", e);
      }
    }

    return {
      sessionId: json.id || null,
      planId,
      purchaseUrl,
      checkoutUrl: purchaseUrl,
    };
  }
);


/**
 * Standard Webhooks signature verification (Whop uses this spec).
 * @see https://github.com/standard-webhooks/standard-webhooks
 */
function verifyWhopSignature(rawBody, headers, secret) {
  if (!secret) return { ok: false, reason: "missing_secret" };
  const id = headers["webhook-id"] || headers["Webhook-Id"] || "";
  const ts = headers["webhook-timestamp"] || headers["Webhook-Timestamp"] || "";
  const sigHeader = headers["webhook-signature"] || headers["Webhook-Signature"] || "";
  if (!id || !ts || !sigHeader) return { ok: false, reason: "missing_headers" };

  // Reject timestamps older than 5 minutes
  const now = Math.floor(Date.now() / 1000);
  const tsNum = Number(ts);
  if (!Number.isFinite(tsNum) || Math.abs(now - tsNum) > 300) {
    return { ok: false, reason: "timestamp" };
  }

  let key = secret;
  if (secret.startsWith("whsec_")) {
    key = Buffer.from(secret.slice(6), "base64");
  } else {
    key = Buffer.from(secret, "utf8");
  }

  const signedContent = `${id}.${ts}.${rawBody}`;
  const expected = crypto.createHmac("sha256", key).update(signedContent, "utf8").digest("base64");

  const parts = String(sigHeader).split(" ");
  for (const part of parts) {
    const [version, sig] = part.split(",", 2);
    if (version === "v1" && sig && timingSafeEqualB64(sig, expected)) {
      return { ok: true };
    }
  }
  return { ok: false, reason: "signature" };
}

function timingSafeEqualB64(a, b) {
  try {
    const ba = Buffer.from(a);
    const bb = Buffer.from(b);
    if (ba.length !== bb.length) return false;
    return crypto.timingSafeEqual(ba, bb);
  } catch {
    return false;
  }
}

async function applyWhopPaymentToOrder(payment, eventType) {
  const meta = payment?.metadata || {};
  const orderId =
    meta.order_id ||
    meta.orderId ||
    payment?.metadata?.order_id ||
    null;
  const paymentId = payment?.id || "";
  const status = payment?.status || eventType;

  // Idempotency: store processed webhook payment ids
  if (paymentId) {
    const dedupRef = db.collection("whop_events").doc(String(paymentId));
    const existing = await dedupRef.get();
    if (existing.exists && existing.data()?.handled) {
      console.log("Whop event already handled", paymentId);
      return { orderId, skipped: true };
    }
    await dedupRef.set(
      {
        paymentId,
        eventType,
        orderId: orderId || null,
        handled: true,
        at: FieldValue.serverTimestamp(),
        payload: {
          status: payment?.status,
          amount: payment?.amount_after_fees ?? payment?.total ?? null,
          currency: payment?.currency || "usd",
          method: payment?.payment_method_type || null,
          card_brand: payment?.card_brand || null,
          card_last4: payment?.card_last4 || null,
        },
      },
      { merge: true }
    );
  }

  if (!orderId) {
    console.warn("Whop payment without order_id metadata", paymentId);
    return { orderId: null, skipped: false };
  }

  const orderRef = db.collection("orders").doc(String(orderId));
  const orderSnap = await orderRef.get();

  const paymentStatus =
    eventType === "payment.succeeded" || status === "succeeded"
      ? "paid"
      : eventType === "payment.failed"
        ? "failed"
        : eventType === "payment.pending"
          ? "pending"
          : eventType === "refund.created"
            ? "refunded"
            : String(status || "unknown");

  if (orderSnap.exists) {
    await orderRef.set(
      {
        paymentStatus,
        paymentProvider: "whop",
        whopPaymentId: paymentId || null,
        paidAt:
          paymentStatus === "paid"
            ? payment?.paid_at || FieldValue.serverTimestamp()
            : orderSnap.data()?.paidAt || null,
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true }
    );
  } else {
    console.warn("Order not found for Whop payment", orderId);
  }

  // Update matching payment docs
  const pays = await db.collection("payments").where("orderId", "==", String(orderId)).get();
  const batch = db.batch();
  pays.forEach((doc) => {
    batch.set(
      doc.ref,
      {
        status: paymentStatus === "paid" ? "paid" : paymentStatus,
        method:
          payment?.card_brand && payment?.card_last4
            ? `${payment.card_brand} •••• ${payment.card_last4}`
            : payment?.payment_method_type || doc.data()?.method || "Whop",
        whopPaymentId: paymentId || null,
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true }
    );
  });
  if (!pays.empty) await batch.commit();

  return { orderId, paymentStatus };
}

/**
 * HTTP webhook endpoint for Whop.
 * Configure in Whop Dashboard → Developer → Webhooks:
 *   URL: https://<region>-<project>.cloudfunctions.net/whopWebhook
 *     or: https://your-domain.com/api/whop/webhook  (via hosting rewrite)
 *   Secret: store as WHOP_WEBHOOK_SECRET
 *   Events: payment.succeeded, payment.failed, payment.pending, refund.created
 */
exports.whopWebhook = onRequest(
  {
    cors: false,
    maxInstances: 20,
  },
  async (req, res) => {
    if (req.method === "GET") {
      res.status(200).send("Whop webhook endpoint ready");
      return;
    }
    if (req.method !== "POST") {
      res.status(405).send("Method Not Allowed");
      return;
    }

    const rawBody =
      typeof req.rawBody === "string"
        ? req.rawBody
        : Buffer.isBuffer(req.rawBody)
          ? req.rawBody.toString("utf8")
          : typeof req.body === "string"
            ? req.body
            : JSON.stringify(req.body || {});

    const secret = process.env.WHOP_WEBHOOK_SECRET || "";
    // Allow skip only when explicitly enabled for local testing
    const skipVerify = process.env.WHOP_WEBHOOK_SKIP_VERIFY === "1";

    if (!skipVerify && secret) {
      const headers = {};
      for (const [k, v] of Object.entries(req.headers || {})) {
        headers[k.toLowerCase()] = Array.isArray(v) ? v[0] : v;
      }
      // normalize
      headers["webhook-id"] = headers["webhook-id"];
      headers["webhook-timestamp"] = headers["webhook-timestamp"];
      headers["webhook-signature"] = headers["webhook-signature"];

      const verified = verifyWhopSignature(rawBody, headers, secret);
      if (!verified.ok) {
        console.warn("Whop webhook signature failed", verified.reason);
        res.status(401).send("Invalid signature");
        return;
      }
    } else if (!secret && !skipVerify) {
      console.warn("WHOP_WEBHOOK_SECRET not set — rejecting webhook");
      res.status(503).send("Webhook secret not configured");
      return;
    }

    let event;
    try {
      event = typeof req.body === "object" && req.body ? req.body : JSON.parse(rawBody);
    } catch (e) {
      res.status(400).send("Invalid JSON");
      return;
    }

    const type = event.type || event.event || "";
    const data = event.data || event;

    try {
      if (
        type === "payment.succeeded" ||
        type === "payment.failed" ||
        type === "payment.pending" ||
        type === "payment.created" ||
        type === "refund.created"
      ) {
        await applyWhopPaymentToOrder(data, type);
      } else {
        console.log("Whop webhook ignored type:", type);
      }
      res.status(200).send("OK");
    } catch (err) {
      console.error("Whop webhook handler error", err);
      // Still 200 to avoid endless retries for permanent errors? Prefer 500 for retryable.
      res.status(500).send("Handler error");
    }
  }
);
