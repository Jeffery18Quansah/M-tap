## M-Tap activation experience

A responsive Next.js App Router experience for M-Tap tag activation.
The activation flow uses the hosted M-Tap switching backend through server-side
Next.js API proxy routes.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3003](http://localhost:3003) (port 3003, so it runs next to the Wallet on 3000, the
Merchant Dashboard on 3001 and the Backoffice on 3002).

## Routes

- `/` — M-Tap product landing page (light mode only). It links out to the Customer Wallet and the Merchant Dashboard, which are separate sites.
- `/activate` — guided test-tag activation flow. It uses `04A38CF2196880` unless a `uid` query parameter supplies another 14-character hexadecimal UID.

The activation flow calls `/api/v1/tags/initiate-pairing` and
`/api/v1/tags/verify-otp`. Requesting a code sends a real SMS through the
backend. Set `MTAP_API_BASE_URL` to override the default hosted backend URL.

## Checks

```bash
npm run lint
npx tsc --noEmit
npm run build
```

## Links to the other apps

The landing page sends people to the Wallet and Merchant Dashboard with plain links
(`lib/app-links.ts`). Set these in `.env.local`; empty values fall back to the live addresses:

| Variable | Live default | Local value |
|---|---|---|
| `NEXT_PUBLIC_WALLET_URL` | `https://app.mtap.gh` | `http://localhost:3000` |
| `NEXT_PUBLIC_MERCHANT_URL` | `https://merchant.mtap.gh` | `http://localhost:3001` |

## Landing page structure

- `components/marketing/` — one file per section, composed in `marketing-home.tsx`.
- `components/illustrations/` — the hand-drawn SVG people and scenes (`kit.tsx` has the shared pieces).
- Animations use Motion (`motion/react`) and respect the device's reduced-motion setting.
