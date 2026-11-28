# M-Tap Customer Wallet (`app.mtap.gh`)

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
| `/login` | Mobile money number, then a 6-digit code |
| `/` | Spent today vs daily limit, your cards, recent activity, controls panel |
| `/cards` | All cards with Freeze/Unfreeze and Revoke (`/cards?uid=…` opens one directly) |
| `/activity` | Full payment history, grouped by day, with "Load more" |
| `/account` | Number, daily limit, light/dark/system, sign out |
| `/activate` | Add a card: scan QR, tap (NFC) or type the code, then confirm by SMS |
| `/pay?tx=…` | Reverse Tap checkout: review, approve with MoMo PIN, result |

## Live vs mock endpoints

The backend's API docs (`/docs` on the API) only list three customer endpoints so far.

| Feature | Status |
|---|---|
| Add a card: send code (`POST /tags/initiate-pairing`) | **Live**: sends a real SMS |
| Add a card: verify code (`POST /tags/verify-otp`) | **Live**: activates the real tag |
| Revoke (`POST /tags/revoke`) | Endpoint exists, but goes through the mock for now (it's permanent) |
| Login, card list, freeze, spend limit, activity, Reverse Tap | **Mock** (`lib/mock-api.ts`) |

Each mock call in `services/` is labelled. Swap it for an `http` call when the endpoint ships.
Mock data lives in memory, so it resets when the page reloads (the mock sign-in is kept).

### Demo tips

- Sign in with any Ghana number and the code `123456`.
- **Add a card sends a real SMS** to the number you signed in with, so use your own.
- `/pay?tx=anything` approves after about 5 seconds; `/pay?tx=demo-decline-1` is declined.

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
| `lib/` | Helpers: `http.ts`, `money.ts`, `phone.ts`, `dates.ts`, `mock-api.ts`… |
| `providers/` | React Query, theme and Motion providers |
| `routes/` | Route string constants |
| `public/brand/` | M-Tap logo (dark text and white text versions) |
| `public/illustrations/wallet/` | Wallet illustrations |

## Money rule

All amounts from the backend are integer **pesewas** (`2500` = `GH¢ 25.00`).
Format them for display only; never do floating-point maths on money.

## Checks

```powershell
pnpm lint
pnpm exec tsc --noEmit
pnpm build
```
