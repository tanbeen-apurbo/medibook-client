# MediBook Client — Next.js 16 Frontend

The frontend for **MediBook**, a doctor appointment booking platform. Built with **Next.js 16 (App Router)**, **React 19**, **Tailwind CSS v4** and **Better Auth** (email/password + optional Google + JWT plugin). It provides a premium gold & ivory public website, a complete booking → Stripe payment → review journey, and separate **patient**, **doctor** and **admin** dashboards with dark and light modes.

> Backend repository: [MediBook Server](https://github.com/tanbeen-apurbo/medibook-server) (Express 5 + MongoDB + Stripe API) running on `http://localhost:5000`.
> New to the stack? Read **[LEARNING_GUIDE.md](./LEARNING_GUIDE.md)** for concepts, a stage-by-stage build walkthrough (A–F), testing notes and interview Q&A.

---

## Demo accounts (after running the server seed; password `MediBook@123`)

| Role | Email | Try this |
| --- | --- | --- |
| Admin | `admin@medibook.com` | Verify doctors, change roles, block/unblock users, refund a seeded payment |
| Patient | `patient@medibook.com` | Book a doctor, pay with Stripe test card `4242 4242 4242 4242`, cancel, review |
| Doctor | `sarah.mitchell@medibook.com` | Approve/decline/complete appointments, edit profile & availability |

---

## Features

### Public
- Landing page: hero, how it works, specializations, featured doctors, live platform statistics (from MongoDB), testimonials, FAQ.
- **Find doctors** (`/doctors`): search, specialization filter, fee range, sorting and pagination — all server-side, with filters kept in the URL.
- **Doctor profile** (`/doctors/[id]`): bio, qualifications, experience, fee, rating, 14-day working calendar, per-day availability, reviews and star distribution.
- **Booking** (`/book/[doctorId]`): choose an available day, pick a free slot, describe the reason, confirm; then pay via Stripe Checkout.
- **Payment pages**: success (server-verified), cancel, printable receipt (`/payment/receipt/[id]`).
- Login / Register (email + password with validation, optional Google button, `/blocked` page). Registration includes a patient/doctor choice and an optional **profile photo** (JPG/PNG/WebP, max 2 MB) previewed locally, uploaded to ImgBB after sign-up and saved to `user.image` through `/api/users/sync`. The sign-in page has no demo quick-fill panel; demo credentials are documented above.

### Patient dashboard
- Overview with real stats, next appointment, recent activity and notifications.
- Appointments: upcoming/past tabs, status + payment filters, search, sort, pagination; **Pay now**, **Edit** (pending only), **Cancel**, **Delete** (cancelled/declined/completed only).
- Payments: totals by status, tabs, search, receipts.
- Reviews: write/edit/delete reviews for completed visits (`ReviewModal`).

### Doctor dashboard
- Overview: stats cards, monthly appointment bar chart, verification status banner.
- Appointments: Approve (only pending **and** paid), Decline, Complete (only approved and after the appointment time), contact patient by email, payment hints.
- Availability: edit working days and time slots.
- Profile: specialization, qualifications, experience, consultation fee, clinic/hospital, bio, profile photo (ImgBB upload), public profile link.

### Admin dashboard
- Overview: 6 stat cards, monthly revenue bar chart, appointment status donut chart, recent payments, pending-verification call-to-action.
- Users: search/filter/sort/paginate, change role (patient/doctor/admin) with explanation and guard rails, block/unblock with confirmation.
- Doctors: pending/verified/rejected/suspended tabs (synced with `?status=`), missing-fields checklist with Verify disabled until complete, Move to review, Reject, Delete, public profile link.
- Appointments: filter by status and payment status, search, sort, paginate; approve paid pending, complete past approved, cancel with reason.
- Payments: totals by status, tabs, search, sort, receipts, **Refund** (Stripe for real payments, instant for seeded demo payments).

### Platform-wide UI
- Gold/ivory design system in `src/app/globals.css` using `#CC8C05 #ECA611 #FDCB23 #FFF36A #FFFEAF #FFFBD6`.
- **Dark & light mode** with `localStorage` persistence and an inline no-flash script.
- Loading skeletons, empty states, error states with retry, toasts, accessible modals, confirm dialogs, Lucide icons, custom CSS charts (no chart library), print styles for receipts, responsive layouts on every page.
- Notifications bell with unread count, profile settings, avatar upload.

---

## Tech stack

| Concern | Choice |
| --- | --- |
| Framework | **Next.js 16.5.3** App Router (plain JavaScript) with `cacheComponents: true`, `partialPrefetching: true`, `reactCompiler: true` |
| UI | **React 19.3.1** |
| Styling | **Tailwind CSS v4.3.3** via `@tailwindcss/turbopack`, CSS variables for themes, custom component classes |
| Icons | `lucide-react` |
| Auth | **Better Auth 1.7.31** (`emailAndPassword`, optional Google, `jwt()` plugin, httpOnly session cookie with cookie cache) + `@better-auth/mongo-adapter` |
| Database (auth only) | **mongodb 7** — stores Better Auth collections in the shared `MediBook` database |
| Route protection | `src/proxy.js` (Next.js 16's renamed middleware) |
| Lint | ESLint 10 + `eslint-config-next` 16.5.3 |

---

## Getting started

```bash
cd MediBook-Client/medibook-client
npm install
cp .env.example .env      # Windows PowerShell: Copy-Item .env.example .env
# fill in BETTER_AUTH_SECRET, MONGODB_URI, NEXT_PUBLIC_API_URL, BETTER_AUTH_URL

npm run dev               # http://localhost:3000
```

The Express API must be running on `NEXT_PUBLIC_API_URL` (`http://localhost:5000`). To load demo data, run `npm run seed` in the server folder **while this client is running** (the seeder signs up accounts through `/api/auth/sign-up/email` here).

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Production build (passes; 27 routes) |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint — 0 errors, 22 warnings (React Compiler hints kept as warnings, see below) |

---

## Environment variables (`.env`)

| Variable | Required | Example | Purpose |
| --- | --- | --- | --- |
| `BETTER_AUTH_URL` | ✅ | `http://localhost:3000` | Public URL of this app (Better Auth base URL, JWT issuer/audience) |
| `BETTER_AUTH_SECRET` | ✅ | long random string (32+ chars) | Signs Better Auth sessions and JWT keys |
| `MONGODB_URI` | ✅ | `mongodb+srv://...` | Same MongoDB database the server uses (`MediBook`) |
| `NEXT_PUBLIC_API_URL` | ✅ | `http://localhost:5000` | Base URL of the Express API |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | optional | `...apps.googleusercontent.com` | Enables Google sign-in (registered only when both values are present). Email/password works without it |

`.env` is git-ignored; `.env.example` contains placeholder values only.

---

## Authentication & token storage (how it works)

1. **Sign up / sign in** runs through Better Auth via `src/lib/auth-client.js` and the route handler `src/app/api/auth/[...all]/route.js`. Email/password and Google are configured in `src/lib/auth.js`.
2. Better Auth keeps a **session** in MongoDB and sets an **httpOnly cookie**. JavaScript on the page cannot read that cookie.
3. After sign-up, the app calls `POST /api/users/sync` once with the chosen role (`patient` or `doctor`; admin emails configured on the server are promoted automatically).
4. For every call to the Express API, `src/lib/get-token-client.js` asks Better Auth for a short-lived **JWT** (`authClient.token()`). The token is kept **only in memory** for that request — it is never written to `localStorage` or `sessionStorage`.
5. `src/lib/api.js` (`apiFetch`) adds `Authorization: Bearer <jwt>` and turns error responses into readable `ApiError`s. `publicFetch` is used for public endpoints.
6. Express verifies the JWT independently using Better Auth's public keys (`/api/auth/jwks`), loads the user's role/status from MongoDB and enforces permissions. The frontend never decides what a user is allowed to do.
7. **Route protection:** `src/proxy.js` checks that the Better Auth session cookie is present for `/dashboard/*`, `/book/*`, `/payment/success` and `/payment/receipt/*`. If missing, it redirects to `/login?next=<path>`; after login the user is returned to `next` (validated to be an internal path). The proxy deliberately does not query MongoDB: it only gates the page shell, while the API (JWT + database lookup) rejects stale/forged cookies with 401 and the dashboard shell then sends the visitor to `/login`. The dashboard shell also redirects blocked accounts to `/blocked`.

### Why is the JWT only in memory?

If a long-lived token sat in `localStorage`, any injected script (XSS) could read and exfiltrate it. Keeping the JWT in a variable with a short lifetime limits the blast radius; the persistent credential is the httpOnly session cookie, which page scripts cannot access. The trade-off is that the app must request a fresh token before each API call — a good trade for a booking app, and it satisfies the "explain token storage" requirement.

---

## Pages

| Route | Type | Description |
| --- | --- | --- |
| `/` | Static | Landing page |
| `/doctors` | Client listing | Doctor directory with URL-synced filters |
| `/doctors/[id]` | Server wrapper + Client | Doctor profile, availability, reviews |
| `/book/[doctorId]` | Server wrapper + Client (protected) | Booking + payment start |
| `/login`, `/register` | Client (`useSearchParams` inside Suspense) | Authentication |
| `/blocked` | Static | Blocked-account explanation |
| `/payment/success` | Client (protected) | Verifies Stripe session with the server |
| `/payment/cancel` | Client | Payment cancelled |
| `/payment/receipt/[id]` | Server wrapper + Client (protected) | Printable receipt |
| `/dashboard` | Client | Redirects to the role dashboard |
| `/dashboard/patient`, `/appointments`, `/payments`, `/reviews` | Client (protected) | Patient area |
| `/dashboard/doctor`, `/appointments`, `/availability`, `/profile` | Client (protected) | Doctor area |
| `/dashboard/admin`, `/users`, `/doctors`, `/appointments`, `/payments` | Client (protected) | Admin area |
| `/api/auth/[...all]` | Route handler | Better Auth endpoints (session, token, JWKS, sign-up/in, Google callbacks) |

---

## Project structure

```
src/
├── proxy.js                      # session-based route protection + ?next= redirect
├── app/
│   ├── layout.js                 # fonts, providers, no-flash theme script
│   ├── globals.css               # Tailwind v4 tokens, light/dark variables, components, print
│   ├── page.js                   # landing page composition
│   ├── doctors/                  # page.js + DoctorsClient.jsx ; [id]/page.js + DoctorDetailsClient.jsx
│   ├── book/[doctorId]/          # page.js (Suspense) + BookingClient.jsx
│   ├── payment/                  # success, cancel, receipt/[id]
│   ├── login/, register/, blocked/, not-found.js
│   ├── dashboard/                # layout.js, page.js, patient/*, doctor/*, admin/*
│   └── api/auth/[...all]/route.js
├── components/
│   ├── layout/                   # Navbar, Footer, Logo, ThemeToggle
│   ├── home/                     # Hero, HowItWorks, Specializations, FeaturedDoctors, StatsBand, ...
│   ├── doctors/DoctorCard.jsx
│   ├── auth/                     # AuthShell, GoogleButton
│   ├── dashboard/                # DashboardShell, Widgets (StatCard, Panel, BarChart, DonutChart...), ReviewModal
│   ├── providers/                # ThemeProvider, ToastProvider
│   └── ui/                       # Primitives (Avatar, Badge, Skeleton, EmptyState, ErrorState, Pagination...), Modal
└── lib/
    ├── auth.js                   # Better Auth server config
    ├── auth-client.js            # Better Auth React client
    ├── get-token-client.js       # in-memory JWT fetcher
    ├── api.js                    # apiFetch / publicFetch / buildQuery / ApiError
    ├── hooks.js                  # useApiData
    ├── format.js                 # date/currency/time helpers
    └── validation.js             # client-side validators
```

---

## Design & Next.js 16 notes

- **Design tokens:** brand colors are defined in `globals.css` (`@theme` + CSS variables). Light mode uses ivory backgrounds with deep brown text; dark mode swaps to warm near-black surfaces with gold accents. Components use token classes (`bg-bg`, `bg-surface`, `text-text`, `text-muted`, `border-border`, `bg-gold`) so both themes stay consistent.
- **No-flash theme:** a tiny inline script in `layout.js` adds `.dark` to `<html>` before first paint using `localStorage.theme` or the system preference; `ThemeProvider` keeps React state in sync afterwards.
- **Tailwind v4 quirk:** `@apply` cannot reference another custom component class, so `.select` repeats the `.input` rules. This is intentional and commented in `globals.css`.
- **`cacheComponents: true` rules we follow:**
  - Client Components calling `useParams()` / `useSearchParams()` are wrapped in `<Suspense>` — usually by a small Server Component `page.js` that also exports `metadata` (see `doctors/[id]`, `book/[doctorId]`, `payment/receipt/[id]`; login/register wrap their inner form in Suspense in the same file).
  - Components rendered during prerender avoid `new Date()` / `Math.random()`; the footer shows timeless text instead of a dynamic year.
- **`instant = false` dashboard wrappers (Next.js 16.3+ instant-navigation validation):** `DashboardShell` is a Client Component that shows a spinner while it loads `/api/users/me`, so it does not render `{children}` during prerender. With `cacheComponents: true`, `next dev` then reported `Could not validate that a segment in your UI has instant navigation` for every dashboard page. Each dashboard route now has a Server Component `page.js` with `export const instant = false` that renders a sibling Client Component (`PatientOverviewClient.jsx`, `AdminUsersClient.jsx`, `AdminDoctorsClient.jsx`, …). `instant` cannot be exported from a `'use client'` file; this is the pattern Next.js documents for Client Component pages. Validation remains enabled app-wide and all dashboard routes still prerender (shown as `○` in build output).
- **React Compiler lint rules:** Next 16.5 ships new rules (`react-hooks/set-state-in-effect`, `react-hooks/refs`, `react-hooks/use-memo`, `react-hooks/immutability`) that flag common beginner-friendly patterns used here (loading data in effects, syncing form state from fetched data, keeping latest values in refs). `eslint.config.mjs` lowers those four to `"warn"` with an explanatory comment. Result: **0 errors, 22 warnings**, build passes.

---

## Verification

- `npm run lint` → 0 errors, 22 warnings.
- `npm run build` → success (Next.js 16.5.3, Turbopack). Prerender output: static pages (`/`, `/doctors`, `/login`, `/register`, `/blocked`, `/payment/cancel`, dashboards shells), partial prerender (`/book/[doctorId]`, `/doctors/[id]`, `/payment/receipt/[id]`), dynamic (`/api/auth/[...all]`), plus the proxy.
- Dev smoke checks: public pages return 200; protected pages return 307 to `/login?next=...` when signed out. All 14 dashboard URLs return 200 for a signed-in user, and `next dev` prints zero `instant-unrendered-segment` warnings.
- The full API journey (93 assertions) was exercised against the live backend, including Stripe Checkout session creation, verification and admin refund.
- Registration photo flow: `/api/uploads/image` requires a JWT and rejects non-PNG/JPG/WebP payloads with 400. ImgBB returned `502`/`code 103` ("You have been forbidden to use this website") for the current key during testing, so the UI treats the photo as optional and still completes registration with a toast.
- **Vercel serverless fix:** on Vercel, authenticated visits to `/dashboard*`, `/book/*` and `/payment/success` returned `500 Internal Server Error`. Runtime logs showed `MongoTopologyClosedError: Topology is closed` from the proxy: it imported Better Auth, which opened a `MongoClient` inside the proxy's serverless handler and reused it after the runtime had closed the connection. `src/proxy.js` now checks only for the Better Auth session cookie (`__Secure-better-auth.session_token` / `better-auth.session_token`) without touching MongoDB; the Express API still validates every request, and the dashboard shell redirects on 401.

---

## Deployment (Vercel)

1. Push this folder to its own GitHub repository.
2. Import it in Vercel — framework preset **Next.js**, root directory is this folder (if the repo root already is `medibook-client`, leave it default).
3. Set environment variables:
   - `BETTER_AUTH_URL=https://your-project.vercel.app`
   - `BETTER_AUTH_SECRET=<long random string>`
   - `MONGODB_URI=<same MongoDB Atlas URI as the server>`
   - `NEXT_PUBLIC_API_URL=https://your-api-host`
   - optional `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` (authorized redirect URI `https://your-project.vercel.app/api/auth/callback/google`)
4. Make sure the server's `CLIENT_URL` equals this deployed URL, and Atlas allows Vercel's network.
5. Redeploy after changing `NEXT_PUBLIC_*` variables (they are baked at build time).

---

## License

Built as a hiring/practice project — free to use for learning and demos.
