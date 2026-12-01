# M-Tap Merchant Dashboard (`merchant.mtap.gh`)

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

None of the merchant endpoints in the spec are deployed yet
(`/merchant/summary`, `/merchant/stream`, `/merchant/terminals`,
`/merchant/transactions/export` all return 404), so the dashboard runs on a
clearly labelled mock layer (`lib/mock-api.ts`). Each mock call in `services/`
is labelled; swap it for a real call when the endpoint ships.

Not in the spec but needed by the UI:

- merchant login (phone + SMS code)
- today's taps so far (the stream only sends new events)
- transactions for a date range (Reports shows totals before downloading)
- terminal pairing

**Payouts (Paystack subaccount) are placeholders.** The real flow must go through
the backend (it needs the Paystack secret key): resolve the MoMo/bank account,
then create the subaccount and store its `subaccount_code` against the merchant.

### Demo tips

- Sign in with any Ghana number and the code `123456`.
- Payout setup: any valid number works; one ending in seven zeros (e.g. `024 000 0000`) acts as "account not found".
- Pair terminal: any 6 letters/numbers work; `000000` acts as an expired code.
- Payouts stay set up after signing out (kept in browser storage). Clear site data to see onboarding again.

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
| `models/` | API data types (`*Model`) |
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
