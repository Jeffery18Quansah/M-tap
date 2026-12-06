// The Customer Wallet and Merchant Dashboard are separate sites; the landing page only links to them.
// Empty values fall back to the live addresses, so production works without extra setup.
export const appLinks = {
  wallet: process.env.NEXT_PUBLIC_WALLET_URL || "https://app.mtap.boronlabs.app",
  merchant: process.env.NEXT_PUBLIC_MERCHANT_URL || "https://merchant.mtap.boronlabs.app",
  // Self-serve sign-up for shops, on the merchant dashboard.
  get merchantRegister() {
    return `${this.merchant}/register`;
  },
  activate: "/activate",
  contactPhone: "tel:+233546007121",
};
