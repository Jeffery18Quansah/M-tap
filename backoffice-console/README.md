# M-Tap Backoffice Console (`ops.mtap.gh`)

Internal console for Boron Labs operations, compliance and engineering staff:
switch health, velocity alerts, merchant onboarding, terminal provisioning,
NFC token inventory and the audit log.

## Stack

Same as the Customer Wallet and Merchant Dashboard, so the three apps look and behave alike:

- Next.js 16 (App Router) + TypeScript (strict)
- Tailwind CSS v4 + shadcn/ui (Radix, Vega preset) with the M-Tap brand theme
- Fonts: Bricolage Grotesque (headings), Poppins (body), Geist Mono
- Phosphor icons, Motion (formerly Framer Motion) for animation
- axios (`lib/http.ts`) + TanStack React Query
- Zod + React Hook Form for forms
- next-themes for light/dark mode

## Run locally

```powershell
Copy-Item .env.example .env.local   # then set MTAP_API_BASE_URL (and NEXT_PUBLIC_ASYNQMON_URL if you have it)
pnpm install
pnpm dev
```

Open http://localhost:3002 (port 3002 so it can run next to the wallet on 3000 and the merchant dashboard on 3001).

## Pages

| Route | What it does |
|---|---|
| `/login` | Work email and password, then a 6-digit authenticator code (MFA is required) |
| `/` (Overview) | Health status, Redis and Postgres numbers, taps per minute, Asynq queues, link to Asynqmon, risk banner |
| `/risk` | Tags frozen by velocity rules. Unfreezing needs a written reason, saved to the audit log |
| `/merchants` | Search and filter, register a merchant, approve KYC, suspend or reactivate (with a reason) |
| `/terminals` | Online/offline from the heartbeat, provision a pod, rotate its signing key. The HMAC secret is shown once only |
| `/tokens` | Inventory by status, look up a tag by UID, upload a factory CSV (checked in the browser first), batch history |
| `/audit` | Filter by entity, action, actor and date; expand a row to see its metadata. `?entity_id=` opens one item's trail |
| `/account` | Profile, role, appearance, sign out. On phones it also lists the pages that don't fit in the bottom bar |

## Backend status

None of the admin endpoints in the spec are deployed yet, and there is no
staff login, so the console runs on a clearly labelled mock layer
(`lib/mock-api.ts`). Each mock call in `services/operations.ts` notes the spec
endpoint it stands in for; swap it for a real call through `lib/http.ts` when
the endpoint ships.

Needed by the UI but not in the spec:

- staff sign-in with MFA, and staff roles
- telemetry for the Overview (Redis, Postgres, Asynq, taps per minute)
- velocity alerts list and unfreeze
- merchant list, KYC approval and suspension
- terminal list and key rotation
- tag lookup by UID

### Security notes

- The terminal HMAC secret is only shown once, held in memory, and never written to the audit log.
- Every staff action is written to the audit log with who did it; risky ones also need a reason (15+ characters).
- Customer numbers are masked (`024 ••• 4567`) everywhere in the console.

### Demo tips

- Sign in with any email and a password of 8+ characters, then the code `123456`.
- The mock data lives in memory, so reloading the page resets it.
- Token upload: try a CSV with a header row, a few 14-character hex UIDs, a duplicate and a bad line.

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
| `lib/` | Helpers (`http.ts`, `utils.ts`, the mock layer) |
| `providers/` | React Query, theme and Motion providers |
| `routes/` | Route string constants |

## Checks

```powershell
pnpm lint
pnpm exec tsc --noEmit
pnpm build
```
