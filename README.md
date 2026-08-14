# Writers Axis — Full-stack React + Firebase

Professional writing marketplace with **customer dashboard**, **admin/writer desk**, live blogs & samples, real-time orders & messaging.

## Admin login (writer desk)

| Field    | Value                          |
|----------|--------------------------------|
| Username | `admin`                        |
| Email    | `writersaxis1@gmail.com`   |
| Password | `WritersAxisAdmin2026!`            |

Go to **/writer-login** and use either the username or the email with the password above.

The first successful login automatically creates the Firebase Auth account and the admin profile in Firestore.

## Customer accounts

1. Go to **/signup** and create a new account (email + password ≥ 6 chars).
2. Or use Firebase Authentication console to create users, then they can log in at **/login**.

Password reset works for both customer and writer via **Forgot password** pages (uses Firebase `sendPasswordResetEmail`).

---

## Quick start

```bash
npm install
npm run dev
```

Open http://localhost:5173

All configuration lives in two `.env` files — see **[Environment variables](#environment-variables)** below.

---

## Firebase setup (required for backend)

Your project is already configured with:

```
projectId: writersaxis-3b813
```

### 1. Enable services in Firebase Console

1. Go to https://console.firebase.google.com → project **writersaxis-3b813**
2. **Authentication** → Sign-in method → enable **Email/Password**
3. **Firestore Database** → Create database (start in **test mode** temporarily, then deploy rules)
4. (Optional) **Storage** if you later add file uploads

### 2. Deploy security rules

```bash
# Install Firebase CLI if needed
npm install -g firebase-tools
firebase login
firebase use writersaxis-3b813

# Deploy rules
firebase deploy --only firestore:rules
```

Rules file: `firestore.rules`

- Public read for `blogs` and `samples`
- Authenticated users can create orders / messages
- Only `role: admin|writer` can write blogs/samples and see all orders
- Customers only see their own orders & payments

### 3. Seed data

On first app load the client runs `ensureSeeded()` which writes demo orders, blogs, samples, and the admin profile **if** the `meta/seed` document does not exist.

If rules block the seed, temporarily set Firestore to test mode, load the app once, then re-deploy the rules.

### 4. Cloud Functions (optional but recommended)

```bash
cd functions
npm install
cd ..
firebase deploy --only functions
```

Functions included:

- `onOrderCreated` – stamps new orders
- `onOrderStatusChange` – auto-creates payment record when status → delivered
- `setUserRole` – callable for promoting users
- `sendEmail` – optional SMTP fallback (requires Firebase **Blaze** plan — not needed for email to work; see Environment variables below)
- `createWhopCheckout` / `whopWebhook` – Whop payment session + webhook handling (optional, only needed if you take payments)

> **Note:** none of the above functions need to be deployed for the app to
> work today. Email delivery uses EmailJS (free, client-side) by default —
> see below.

---

## Environment variables

There are **two** `.env` files. Keep it that way — one is bundled into the
browser, the other never leaves the server.

### `/.env` (root — client, loaded by Vite)

Safe-for-browser values only (Firebase web config, Whop checkout links,
and EmailJS IDs are all meant to be public; access/sending is controlled
by `firestore.rules`, Whop, and your EmailJS template — not by hiding
these):

```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
VITE_FIREBASE_MEASUREMENT_ID=...

VITE_WHOP_CHECKOUT_URL=...
VITE_WHOP_COMPANY_ID=...
VITE_WHOP_PLAN_ID=...

# Free email delivery — no Firebase billing needed, see docs/EMAIL_AND_AUTH.md
VITE_EMAILJS_SERVICE_ID=
VITE_EMAILJS_TEMPLATE_ID=
VITE_EMAILJS_PUBLIC_KEY=

VITE_SITE_URL=
```

### `/functions/.env` (server only, never bundled — optional)

Only needed if you later upgrade to Firebase's **Blaze** plan and want raw
SMTP instead of EmailJS, or want to enable Whop payments:

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=writersaxis1@gmail.com
SMTP_PASS=your-gmail-app-password
ADMIN_EMAIL=writersaxis1@gmail.com
MAIL_FROM_NAME=Writers Axis

WHOP_API_KEY=
WHOP_COMPANY_ID=
WHOP_PRODUCT_ID=
WHOP_WEBHOOK_SECRET=
```

Both files are git-ignored (see `.gitignore`) so credentials never get
committed. Restart `npm run dev` (and redeploy functions, if used) after
editing either file.

---

## Architecture

```
src/
  lib/
    firebase.js     ← init (Auth, Firestore, Storage, Analytics)
    db.js           ← pricing helpers + Firestore CRUD + seed
  context/
    AppContext.jsx  ← Auth state, real-time listeners, login/signup/reset,
                      updateDB() that writes to Firestore
  pages/
    Login / Signup / ForgotPassword
    WriterLogin / WriterForgotPassword
    customer/CustomerDashboard
    writer/WriterDashboard
    marketing/*     (Home, Blogs, Samples …)
  components/
    dashboard/…     (orders, messages, blogs editor, samples editor…)
```

### Real-time data flow

1. `AppProvider` attaches `onSnapshot` listeners to every collection.
2. Any change (customer creates order, admin updates status, new blog post…) is written to Firestore.
3. All connected clients receive the update immediately and re-render.
4. Marketing pages (`Blogs.jsx`, `Samples.jsx`, `Home.jsx`) still call `getDB()` which is kept in sync via a localStorage bridge, so published blogs/samples appear on the public site without a full page reload.

### Auth flow

- **Customer**: Firebase Auth email/password → profile doc in `users/{uid}` with `role: "customer"`.
- **Admin/Writer**: same Auth system. Login accepts username `admin` or the email `writersaxis1@gmail.com`. Profile has `role: "admin"`.
- Password can only be changed by the account owner via Firebase reset email (or Firebase Console).

---

## Changing the admin password

1. Log in at `/writer-login`.
2. Use “Forgot password” → reset link is sent to `writersaxis1@gmail.com`.
3. Or change it in Firebase Console → Authentication → Users.

Only the admin account can change its own credentials.

---

## Making everything connect

| Action                         | Where it lands              | Visible to                          |
|--------------------------------|-----------------------------|-------------------------------------|
| Customer places order          | `orders` collection         | Customer dashboard + Writer desk    |
| Customer / writer sends message| `messages` collection       | Both sides of that order            |
| Writer changes order status    | `orders`                    | Customer sees new status instantly  |
| Writer publishes blog          | `blogs`                     | `/blogs` and Home page              |
| Writer adds sample             | `samples`                   | `/samples` and Home page            |
| Customer updates profile       | `users`                     | Writer’s Customers list             |

---

## Production build & hosting

```bash
npm run build
firebase deploy --only hosting,firestore:rules,functions
```

---

## Troubleshooting

**“Missing or insufficient permissions”**
→ Deploy `firestore.rules` or temporarily allow all in the rules for development.

**Admin login fails the first time**
→ The code creates the Auth user on first successful credential match. Make sure Email/Password provider is enabled.

**Data not appearing after create**
→ Check browser console for Firestore errors. Confirm the real-time listener is active (Network tab → WebChannel).

**Marketing blogs still show old content**
→ Hard-refresh the page; the localStorage bridge updates on every snapshot.

---

## New features (Support, Contact, Policies, Reviews)

### Admin sidebar (Writer desk)
- **Contact inbox** — public Contact page submissions; read & reply
- **Ratings** — all customer order reviews; edit/delete
- **Policies & legal** — CRUD for Policies, Privacy, Terms (live on site)
- **Support** — customer tickets inbox + reply

### Customer
- **Support** — submit tickets; see admin replies
- **Policies** — reads live content from admin
- **Order reviews** — rate delivered/review orders (CRUD)

### Email notifications
Admin (`writersaxis1@gmail.com`) is notified on:
- New order
- New order message
- Revision request
- Contact form
- Support ticket
- New review

Notifications are always stored in Firestore (`notifications` collection).

**Real email delivery** goes out through EmailJS's free tier (connected to
`writersaxis1@gmail.com`) — no Firebase billing plan required. Set the
three `VITE_EMAILJS_*` values in the root `.env` (see
[Environment variables](#environment-variables) above and
[docs/EMAIL_AND_AUTH.md](docs/EMAIL_AND_AUTH.md) for the 5-minute setup),
then restart `npm run dev`.

---

## Email templates

Notification emails use branded HTML templates in `src/lib/emailTemplates.js`:

- New order, message, revision, contact, support, review
- Dedicated **2FA verification code** template

Templates are sent via EmailJS once `VITE_EMAILJS_SERVICE_ID` / `VITE_EMAILJS_TEMPLATE_ID` / `VITE_EMAILJS_PUBLIC_KEY` are set in the root `.env`.

## Admin two-factor authentication (2FA)

Admin login is protected by **email OTP** by default:

1. Enter username/password at `/writer-login`
2. A 6-digit code is emailed to `writersaxis1@gmail.com` (HTML template)
3. Enter the code to open the Writer Desk

- Codes expire in **10 minutes**, max **5 attempts**
- Session stays verified for **12 hours** (browser session)
- Toggle 2FA on/off under **Settings → Two-factor authentication**
- If EmailJS isn't configured yet, delivery will silently fail (nothing is shown on screen) — set up `VITE_EMAILJS_*` in `.env` as above to fix it

Firestore stores only a **hash** of the code under `meta/mfa_{uid}`.

## Email & authentication

See **[docs/EMAIL_AND_AUTH.md](docs/EMAIL_AND_AUTH.md)** for EmailJS setup, branded HTML emails, and the Firebase auth flow (customer, Google, admin MFA).

