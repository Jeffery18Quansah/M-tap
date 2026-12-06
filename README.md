# M-Tap

Client apps for M-Tap (Boron Labs), in one git repo. Each folder is an
independent Next.js app with its own dependencies.

| Folder | App | Status |
|---|---|---|
| `landing/` | Marketing site + `/activate` tag activation flow (npm, port 3003) | Built (links to the Wallet and Merchant Dashboard) |
| `customer-wallet/` | Customer Wallet PWA — `app.mtap.boronlabs.app` (pnpm, port 3000) | Built (connected to the backend) |
| `merchant-dashboard/` | Merchant Counter Dashboard — `merchant.mtap.boronlabs.app` (pnpm, port 3001) | Connected to the backend |
| `backoffice-console/` | Backoffice Console — `ops.mtap.boronlabs.app` (pnpm, port 3002) | Connected to the backend |

Run an app from its own folder, e.g. `cd customer-wallet; pnpm dev`.
