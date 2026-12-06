# M-Tap Customer Wallet (`app.mtap.boronlabs.app`)

Mobile-first PWA for M-Tap customers: add cards and stickers, set a daily spend limit,
see payment history, freeze or revoke a lost card, and pay with Reverse Tap.

## Stack

- Next.js 16 (App Router) + TypeScript (strict)
- Tailwind CSS v4 + shadcn/ui (Radix, Vega preset) with the M-Tap brand theme
- Fonts: Bricolage Grotesque (headings), Poppins (body), Geist Mono
- Phosphor icons, Motion (formerly Framer Motion) for animation
- axios (`lib/http.ts`) + TanStack React Query
- Zod + React Hook Form for forms
- next-themes for light/dark mode

## Run locally

```powershell
Copy-Item .env.example .env.local   # then set MTAP_API_BASE_URL
pnpm install
pnpm dev
```

Open http://localhost:3000.

## Pages

| Route | What it does |
|---|---|
| `/login` | Mobile money number, then a 6-digit code. A number with no tag linked is sent to `/activate` first |
| `/` | Spent today vs daily limit, your cards, recent activity, controls panel |
| `/cards` | All cards with Freeze/Unfreeze and Revoke (`/cards?uid=…` opens one directly) |
| `/activity` | Full payment history, grouped by day, with "Load more" |
| `/account` | Number, daily limit, light/dark/system, sign out |
| `/activate` | Link a tag (signed out for a first tag, signed in to add more): find the tag, choose number and network, pay the one-off GH₵ 1.00 fee |
| `/pay?tx=…` | Reverse Tap checkout: review, approve with MoMo PIN, result |

## Backend endpoints

Every screen talks to the Go backend (`m-tap-backend`) through `/api/v1`; there is no mock layer.

| Feature | Endpoints |
|---|---|
| Sign in | `POST /auth/customer/request-otp`, `POST /auth/customer/verify-otp`, `GET /customer/me`, `POST /auth/refresh`, `POST /auth/logout` |
| Link a tag (GH₵ 1.00 Paystack check) | `POST /tags/initiate-pairing`, `POST /tags/verify-otp` (only when Paystack sends a code), `GET /tags/pairing/:reference` |
| Cards | `GET /customer/tags`, `POST /tags/freeze`, `POST /tags/revoke` |
| Spending and activity | `GET /customer/me`, `PATCH /customer/spend-limit`, `GET /customer/transactions` |
| Reverse Tap | `GET /checkout/reverse-tap/:tx_id`, `POST /checkout/reverse-tap`, `GET /checkout/transactions/:id/status` |

Sessions are HttpOnly cookies set by the backend. `lib/http.ts` refreshes an expired access cookie once and
retries the request.

### Things to know

- A number only gets into the wallet once it has a linked tag. Whether it has one is checked after the SMS code,
  so the sign-in screen never reveals which numbers are M-Tap customers.
- Linking does not sign anyone in: after the GH₵ 1.00 prompt is approved, first-time customers sign in with an SMS code.
- Most numbers get the GH₵ 1.00 prompt straight away; only some (first-time MTN) get a Paystack SMS code first.
- For local testing, run the backend with `MOCK_PAYSTACK_SUCCESS=true`: linking completes straight away and
  payments settle about a second after you press Pay.

## How API calls work

The browser calls `/api/v1/*` on this app. `next.config.ts` rewrites those
requests to `MTAP_API_BASE_URL`, so the backend URL stays server-side and
there are no CORS issues.

## Folder structure

| Folder | Purpose |
|---|---|
| `app/(app)/` | Pages inside the app shell (sidebar / bottom bar) |
| `app/(flow)/` | Full-screen flows (add a card, pay) |
| `app/login/` | Sign in |
| `components/ui/` | shadcn/ui primitives |
| `components/` | Shared components (app shell, logo, cards, forms…) |
| `models/` | API data types (`*Model`) |
| `services/` | API calls (`*Service`) |
| `hooks/` | React Query hooks (`use*`), exported from `hooks/index.ts` |
| `schemas/` | Zod form schemas |
| `lib/` | Helpers: `http.ts`, `money.ts`, `phone.ts`, `dates.ts`… |
| `providers/` | React Query, theme and Motion providers |
| `routes/` | Route string constants |
| `public/brand/` | M-Tap logo (dark text and white text versions) |
| `public/illustrations/wallet/` | Wallet illustrations |

## Money rule

All amounts from the backend are integer **pesewas** (`2500` = `GH₵ 25.00`).
Format them for display only; never do floating-point maths on money.

## Checks

```powershell
pnpm lint
pnpm exec tsc --noEmit
pnpm build
```
