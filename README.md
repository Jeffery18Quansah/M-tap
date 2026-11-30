# M-Tap

Client apps for M-Tap (Boron Labs), in one git repo. Each folder is an
independent Next.js app with its own dependencies.

| Folder | App | Status |
|---|---|---|
| `landing/` | Marketing site + `/activate` tag activation flow (npm) | Existing |
| `customer-wallet/` | Customer Wallet PWA — `app.mtap.gh` (pnpm, port 3000) | Built (some endpoints mocked) |
| `merchant-dashboard/` | Merchant Counter Dashboard — `merchant.mtap.gh` (pnpm, port 3001) | Built (endpoints mocked, Paystack payouts are placeholders) |

Planned: Backoffice Console (`ops.mtap.gh`).

Run an app from its own folder, e.g. `cd customer-wallet; pnpm dev`.
