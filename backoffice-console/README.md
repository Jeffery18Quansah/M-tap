# M-Tap Backoffice Console (`ops.mtap.boronlabs.app`)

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
Copy-Item .env.example .env.local   # then set MTAP_API_BASE_URL
pnpm install
pnpm dev
```

Open http://localhost:3002 (port 3002 so it can run next to the wallet on 3000 and the merchant dashboard on 3001).

## Pages

| Route | What it does |
|---|---|
| `/login` | Work email and password, then a 6-digit authenticator code (MFA is required) |
| `/` (Overview) | Money moved and M-Tap's fees, taps and success rate, customers, merchants, pods online, daily volume, top merchants, risk banner |
| `/system` | Health status, Redis and Postgres numbers, taps per minute, background job queues |
| `/risk` | Tags frozen by velocity rules. Unfreezing needs a written reason, saved to the audit log |
| `/merchants` | Search and filter, register a merchant, approve KYC, suspend or reactivate (with a reason) |
| `/terminals` | Online/offline from the heartbeat, provision a pod, rotate its signing key. The HMAC secret is shown once only |
| `/tokens` | Inventory by status, look up a tag by UID, upload a factory CSV (checked in the browser first), batch history |
| `/audit` | Filter by entity, action, actor and date; expand a row to see its metadata. `?entity_id=` opens one item's trail |
| `/account` | Profile, role, appearance, sign out. On phones it also lists the pages that don't fit in the bottom bar |

## Backend

Every page talks to the Go backend (`m-tap-backend`); there is no mock layer any more.

| Page | Endpoints |
|---|---|
| `/login` | `POST /auth/admin/login` (email and password, returns an MFA challenge), `POST /auth/admin/verify-mfa` (6-digit TOTP code; sets the session cookies), `GET /admin/me` |
| Overview | `GET /admin/overview?days=` (money, taps, customers, merchants, pods, daily volume, top merchants), `GET /admin/notifications`, `POST /admin/notifications/read` |
| `/system`, `/risk` | `GET /admin/telemetry` (Redis, Postgres pool, Asynq queues, taps per minute and frozen tags in one call, every 10 s), `POST /admin/tokens/:tag_uid/unfreeze` |
| `/merchants` | `GET /admin/merchants`, `POST /admin/merchants`, `POST /admin/merchants/:id/kyc-review` (approve or reject), `PATCH /admin/merchants/:id` (suspend or reactivate, with a reason) |
| `/terminals` | `GET /admin/terminals`, `POST /admin/terminals`, `POST /admin/terminals/:id/rotate-key` |
| `/tokens` | `GET /admin/tokens/inventory` (counts and the 20 newest batches), `GET /admin/tokens/:tag_uid`, `POST /admin/tokens/batch` (multipart CSV) |
| `/audit` | `GET /admin/audit-logs` (`q` matches an ID, merchant code, terminal identifier or staff email) |
| `/account` | `POST /auth/logout` |

The access cookie lasts about 15 minutes; `lib/http.ts` refreshes it once on a 401 and replays the
request. If the refresh fails, the session is cleared and the console goes back to `/login`.

Things to know:

- Every `/admin/*` call needs a session that passed the authenticator check, and the backend can also
  limit them to office/VPN addresses (`ADMIN_ALLOWED_CIDRS`). A staff account without MFA can't use the console.
- Local development: `go run ./cmd/seed` in the backend creates `ops@boronlabs.gh` with a known TOTP
  secret (printed by the seed); add that secret to an authenticator app to get codes.
- Staff roles (`SUPER_ADMIN`, `OPS`, `COMPLIANCE`) are shown but don't change what the console allows yet;
  the backend lets all three use every admin endpoint.
- Merchants registered here are active straight away (the backend checks the MoMo number with Paystack and
  creates the payout split). Self-registered merchants arrive as "Awaiting KYC" for review.
- Rotating a terminal key stops the old key at once: the terminal can't take payments until the new
  secret is loaded.

### Security notes

- The terminal HMAC secret is only shown once, held in memory, and never written to the audit log.
- Every staff action is written to the audit log with who did it; risky ones also need a reason (15+ characters).
- Customer numbers are masked (`024 ••• 4567`) everywhere in the console.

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
| `lib/` | Helpers (`http.ts`, `api-error.ts`, `utils.ts`) |
| `providers/` | React Query, theme and Motion providers |
| `routes/` | Route string constants |

## Checks

```powershell
pnpm lint
pnpm exec tsc --noEmit
pnpm build
```
