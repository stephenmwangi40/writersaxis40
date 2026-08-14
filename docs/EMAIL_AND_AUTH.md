# Email delivery (EmailJS for 2FA only, SMTP for everything else)

**Policy:** EmailJS is used **only** for admin 2FA verification codes.
All other transactional mail (welcome, order placed, admin alerts, contact form)
is sent via the Firebase Cloud Function `sendEmail` (nodemailer / SMTP).

---

----------|--------------------|--------------------------------------------|
   | **To Email**    | `{{to_email}}`     | Dynamic recipient (customer or admin)      |
   | **From Name**   | `{{from_name}}`    | Sent as `Writers Axis`                     |
   | **Reply To**    | `{{reply_to}}`     | Admin inbox for replies                    |
   | **Subject**     | `{{subject}}`      | Full subject from the app                  |
   | **Content**     | `{{{html_body}}}`  | **Triple** braces = raw HTML (not escaped) |
   | Plain text (optional) | `{{message}}` | Multipart fallback                         |

4. Save → copy the **Template ID**.
5. Account → **API Keys** → copy the **Public Key**.

### Configuration (root `.env` — this one *is* bundled into the client, which is fine here: none of these three IDs are secret, they only let you send through your own connected template)

```env
VITE_EMAILJS_SERVICE_ID=service_xxxxxxx
VITE_EMAILJS_TEMPLATE_ID=template_xxxxxxx
VITE_EMAILJS_PUBLIC_KEY=xxxxxxxxxxxxxxx
```

Restart `npm run dev` after saving.

### How the client triggers a send (`src/lib/notify.js`)

```js
await fetch("https://api.emailjs.com/api/v1.0/email/send", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ service_id, template_id, user_id: publicKey, template_params }),
});
```

| Email type              | To       | Builder                                    |
|--------------------------|----------|---------------------------------------------|
| Welcome + password       | Customer | `buildWelcomeCredentialsEmail`               |
| Order placed + pay CTAs  | Customer | `buildCustomerOrderPlacedEmail`              |
| Admin alerts / 2FA       | Admin    | `buildNotificationEmail` / `build2FAEmail`   |
| Contact form             | Admin    | `notifyAdmin` (Contact.jsx)                  |

All mail is sent through `writersaxis1@gmail.com` and admin-facing notices
are delivered to the same address (`ADMIN_NOTIFY_EMAIL` in `notify.js`).

### Optional upgrade path: raw SMTP via Cloud Function

A `sendEmail` Firebase Cloud Function (`functions/src/index.js`, using
nodemailer over SMTP) is also included in this project and is tried
automatically as a fallback if EmailJS isn't configured. It is **not
required** — it only works once the project is on Firebase's Blaze plan.
Configure it later via `functions/.env` (`SMTP_HOST`, `SMTP_PORT`,
`SMTP_USER`, `SMTP_PASS`) if/when you want raw SMTP instead of EmailJS.

---

## 2. Email template structure (`src/lib/emailTemplates.js`)

```
BRAND            → name, colors
wrap()           → outer shell (header, body, footer, preheader)
escapeHtml()     → XSS-safe text
ctaButton()      → clickable Pay / Login buttons
siteBaseUrl()    → VITE_SITE_URL or window.origin

Exports:
  buildNotificationEmail          → admin notices
  build2FAEmail                   → writer desk codes
  buildOrderEmail                 → admin new-order summary
  buildWelcomeCredentialsEmail    → customer login details
  buildCustomerOrderPlacedEmail   → order + Pay with Card / Pay another way
```

All customer copy is branded **Writers Axis**

---

## 3. Firebase authentication flow

```
Firebase Auth  --onAuthStateChanged-->  AppContext (profile, role)
```

### Customer paths

| Action | API | Result |
|--------|-----|--------|
| Sign up (email) | `createUserWithEmailAndPassword` + `users/{uid}` role customer | Auto-signed in |
| Log in (email) | `signInWithEmailAndPassword` | Customer dashboard |
| Google | `signInWithPopup` → create user doc if new | Dashboard + photoURL |
| Forgot password | `sendPasswordResetEmail` + continueUrl `/reset-password` | Firebase email → branded in-app form |
| Reset password (link) | `confirmPasswordReset(oobCode, newPassword)` | `/reset-password` page |
| Change password | `reauthenticateWithCredential` + `updatePassword` | Profile page |
| Avatar (incl. Google) | `avatarId` on `users/{uid}` | Client chooses cartoon; admin sees same |
| Guest checkout | Generated password → signup → welcome email → order with uid | Client + admin see order |

### Writer / admin

| Action | API | Result |
|--------|-----|--------|
| Writer login | Email/password | MFA if enabled |
| Admin MFA | Code via email → verify | Writer desk |
| Logout | `signOut` | Public site |

### Role resolution

1. Load `users/{uid}` from Firestore.
2. Missing + admin email → create admin.
3. Missing + Google → create customer (`photoURL`).
4. `role === "customer"` → `/dashboard`; else → `/writer`.

### Orders

- `customerId` = auth uid (or guest uid after signup).
- Client filters own orders; admin sees all.
- Whop webhook updates `paymentStatus`.

---

## 4. Quick test checklist

1. Set EmailJS env → restart Vite.
2. Guest Order now → welcome + order emails in customer inbox.
3. Click Pay with Card / Pay another way in the email.
4. Log in → order under My orders; admin sees it too.
5. Profile → change password or Forgot password.
6. Google sign-up → order → admin visibility.

---

## 5. Session persistence & avatars

- Auth uses `browserLocalPersistence` (`src/lib/firebase.js`). Users stay signed in across hard refresh until they log out.
- Profile is also cached in localStorage so the dashboard paints immediately on refresh.
- Customers (email **and** Google) pick a cartoon avatar in **Profile**. `UserAvatar` prefers `avatarId` over Google `photoURL`, so admin/writer views match the client.

## 6. Password reset email (Firebase Console)

Firebase Auth owns the reset email. To brand it:

1. Firebase Console → Authentication → Templates → **Password reset**.
2. Set sender name to **Writers Axis**.
3. Optionally paste HTML from `buildPasswordResetEmailReference()` in `src/lib/emailTemplates.js` (variables `%LINK%`, `%EMAIL%`).
4. Ensure authorized domains include your production host.
5. App sends reset with `continueUrl` → `/reset-password` so the **in-app form** (New password / Confirm) handles the code.

