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
- `/activate` — link a tag to a mobile money number (the quick activation, no sign-in). Opening it
  from the packaging QR code (`?uid=04A38CF2196880`) fills in the tag.

### Linking a tag: the GH₵ 1.00 check (mocked)

Linking proves the number belongs to the customer with a one-off, **non-refundable GH₵ 1.00**
Paystack mobile money charge: choose number and network, agree to the fee, type the code Paystack
texts, then approve the GH₵ 1.00 USSD prompt with your PIN. The tag is linked when the payment succeeds.

The backend endpoints don't exist yet, so `/activate` uses `lib/linking-mock.ts`. Swap each mock
function for a real call when the endpoints ship.

Demo: Paystack code `123456` links the tag; `000000` = declined, `111111` = not enough balance,
`999999` = no answer. Tag `04B89DE1207191` is already linked to someone else. Mock data resets on reload.

Network logos are in `public/networks/` (MTN from Wikimedia Commons; Telecel and AT from their own
websites). Swap in official files from each network's brand kit before launch.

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
| `NEXT_PUBLIC_WALLET_URL` | `https://app.mtap.boronlabs.app` | `http://localhost:3000` |
| `NEXT_PUBLIC_MERCHANT_URL` | `https://merchant.mtap.boronlabs.app` | `http://localhost:3001` |

## Landing page structure

- `components/marketing/` — one file per section, composed in `marketing-home.tsx`.
- `components/illustrations/` — the hand-drawn SVG people and scenes (`kit.tsx` has the shared pieces).
- Animations use Motion (`motion/react`) and respect the device's reduced-motion setting.
