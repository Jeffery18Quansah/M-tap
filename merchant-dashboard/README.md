# M-Tap Merchant Dashboard (`merchant.mtap.boronlabs.app`)

Web and tablet portal for M-Tap merchants: live view of incoming taps,
today's takings, counter pod status, and end-of-day reconciliation.

## Stack

Same as the Customer Wallet, so the two apps look and behave alike:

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

Open http://localhost:3001 (port 3001 so it can run next to the wallet on 3000).

## Pages

| Route | What it does |
|---|---|
| `/login` | Business phone number, then a 6-digit code |
| `/payout-setup` | Onboarding: set up the Paystack payout account (subaccount). Required before using the dashboard. `?change=1` is used from Account to change it |
| `/` (Live) | Today's totals and the live tap stream, with a reconnect banner if the feed drops |
| `/terminals` | Counter pods and SoftPOS phones, Online/Offline from the last heartbeat, pair a terminal |
| `/reports` | Totals for a date range and the reconciliation CSV download |
| `/account` | Business, payout account, appearance, sign out |

## Backend status

The dashboard talks to the Go backend (`m-tap-backend`); there is no mock layer.

| Screen | Endpoints |
|---|---|
| Sign in | `POST /auth/merchant/request-otp`, `POST /auth/merchant/verify-otp`, then `GET /merchant/me` |
| Session | `GET /merchant/me` (operator, role and business); `POST /auth/refresh` on a 401; `POST /auth/logout` |
| Live | `GET /merchant/summary`, `GET /merchant/transactions?from=today&to=today` (all pages), `GET /merchant/stream` (SSE) |
| Terminals | `GET /merchant/terminals`, `POST /merchant/terminals/pair`, `PATCH /merchant/terminals/:id` (pause/resume), `DELETE /merchant/terminals/:id` (unpair) |
| Reports | `GET /merchant/transactions?from&to` (all pages), `GET /merchant/transactions/export` (CSV) |
| Payout setup | `GET /settlement/resolve-account`, `POST /merchant/settlement-account/request-otp`, `PATCH /merchant/settlement-account` |

Notes:

- Sessions are HttpOnly cookies set by the backend. `lib/http.ts` refreshes once on a 401 and retries.
- The live stream reconnects on its own and resumes from the last event it saw (`Last-Event-ID` /
  `?last_event_id`). If the session expired it refreshes first; after a reconnect the page re-fetches
  today's taps and totals.
- Roles: owners and managers can pair, pause and unpair terminals and download reports. Only the owner
  can change the payout account (the backend texts the owner a code first). Cashiers see the live
  feed and terminals; their "Pending payout" tile shows "—" because the summary is owners/managers only.
- A business has a payout account once its settlement details were checked with Paystack (at
  registration or in Payout setup). The Paystack subaccount itself is created when M-Tap approves KYC,
  so until then Account shows "Awaiting approval".
- Unpairing retires the terminal and rotates its signing key; M-Tap has to provision it again to reuse it.
- Bank codes in `lib/payout-providers.ts` match the backend's built-in Ghana list.

## How API calls work

The browser calls `/api/v1/*` on this app. `next.config.ts` rewrites those
requests to `MTAP_API_BASE_URL`, so the backend URL stays server-side and
there are no CORS issues.

## Folder structure

| Folder | Purpose |
|---|---|
| `app/` | Routes and layouts |
| `components/ui/` | shadcn/ui primitives |
| `components/` | Shared components |
| `models/` | App data types (`*Model`) and raw backend shapes (`*ApiModel`) |
| `services/` | API calls (`*Service`) |
| `hooks/` | React Query hooks (`use*`) |
| `schemas/` | Zod form schemas |
| `lib/` | Helpers (`http.ts`, `utils.ts`) |
| `providers/` | React Query, theme and Motion providers |
| `routes/` | Route string constants |

## Money rule

All amounts from the backend are integer **pesewas** (`2500` = `GH₵ 25.00`).
Format them for display only; never do floating-point maths on money.

## Checks

```powershell
pnpm lint
pnpm exec tsc --noEmit
pnpm build
```
