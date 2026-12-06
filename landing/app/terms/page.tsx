import type { Metadata } from "next";
import Link from "next/link";

import { Bullets, LegalDocument, type LegalSection } from "@/components/legal/legal-document";
import { company, legalDates, prices } from "@/lib/company";

export const metadata: Metadata = {
  title: "Terms of use — M-Tap",
  description: "The terms that apply when you use M-Tap cards, the M-Tap Wallet, the merchant dashboard and M-Tap pods.",
};

const contact = (
  <>
    email <a href={`mailto:${company.email}`} className="underline hover:text-black">{company.email}</a> or call{" "}
    <a href={company.phoneHref} className="underline hover:text-black">{company.phoneDisplay}</a>
  </>
);

const sections: LegalSection[] = [
  {
    id: "about",
    title: "About these terms",
    body: (
      <>
        <p>
          M-Tap is run by {company.name} (“{company.shortName}”, “we”, “us”), a company in {company.country}. These terms apply
          to everyone who uses M-Tap: customers who carry an M-Tap card, and shops (“merchants”) that take payments with an
          M-Tap pod and the merchant dashboard.
        </p>
        <p>
          By linking a card, signing in to the M-Tap Wallet or the merchant dashboard, or taking payments with a pod, you agree
          to these terms and to our <Link href="/privacy" className="underline hover:text-black">privacy policy</Link>.
        </p>
      </>
    ),
  },
  {
    id: "service",
    title: "What M-Tap does",
    body: (
      <>
        <p>
          M-Tap lets you pay from your mobile money wallet by tapping a card on a shop’s pod. The pod sends the amount to
          M-Tap, and your mobile money provider asks you to approve the payment with your PIN on your own phone.
        </p>
        <p>
          M-Tap is not a bank or a mobile money provider. We do not hold your money: it stays in your mobile money wallet
          until you approve a payment. Payments are processed by our payment partner, Paystack, and your mobile money
          provider, under their own terms.
        </p>
      </>
    ),
  },
  {
    id: "cards",
    title: "Your card and account",
    body: (
      <Bullets
        items={[
          "You must be at least 18, or have your parent or guardian’s permission, and hold a mobile money account in your own name.",
          `To link a card, you confirm your mobile money number with a one-off GH₵ ${prices.linkingFee.toFixed(2)} charge. One card links to one number.`,
          "The card holds no money and no PIN. Only the card’s ID is stored on it.",
          "You sign in to the M-Tap Wallet with your number and a code sent by SMS. Keep your phone and codes to yourself.",
          "You can set a daily spending limit and freeze your card in the Wallet at any time. If you lose your card, freeze it straight away.",
        ]}
      />
    ),
  },
  {
    id: "payments",
    title: "Payments",
    body: (
      <>
        <p>
          A payment happens only when you approve it with your mobile money PIN. Before you approve, check the amount and
          the shop name on your phone. If you don’t approve, nothing is taken.
        </p>
        <p>
          Once approved, a payment can’t be cancelled through M-Tap. Ask the shop for a refund if something went wrong with
          your purchase: refunds for goods and services are the shop’s responsibility. If you think a payment was made in
          error or without your approval, contact us and we’ll help you look into it.
        </p>
        <p>
          We may refuse or pause a payment, or freeze a card, if we believe it is being misused, for example after repeated
          unanswered payment prompts.
        </p>
      </>
    ),
  },
  {
    id: "merchants",
    title: "If you are a merchant",
    body: (
      <>
        <Bullets
          items={[
            "You must give us true details about your business and the people who run it, and the documents we ask for to confirm who you are.",
            "You must only charge customers for real sales, at the price you would charge any other way.",
            "You are responsible for the goods and services you sell, and for refunds and complaints about them.",
            "You must keep the pod safe, use it only at your own business, and keep your dashboard sign-in details private. Tell us straight away if a pod is lost or stolen.",
            "Rented pods and pods on deposit remain ours. Return them in working condition, apart from normal wear, when you stop using M-Tap.",
          ]}
        />
        <p>
          Your share of each payment is sent to the bank or mobile money account you give us, through Paystack. Check that
          account carefully: we are not responsible for money sent to a wrong account you gave us.
        </p>
      </>
    ),
  },
  {
    id: "fees",
    title: "Fees",
    body: (
      <>
        <p>
          Merchants pay the fees on our <Link href="/pricing" className="underline hover:text-black">pricing page</Link>, plus
          Paystack’s processing fee. Fees are taken from each payment when it is split. Monthly pod rent is billed in advance.
        </p>
        <p>
          Customers pay for their card and the one-off linking charge. We don’t add a fee to your payments at the counter.
          We will tell you at least 30 days before we raise any fee.
        </p>
      </>
    ),
  },
  {
    id: "not-allowed",
    title: "What you must not do",
    body: (
      <Bullets
        items={[
          "Use M-Tap for anything illegal, including fraud or money laundering.",
          "Use another person’s card or number without their permission.",
          "Copy, change or tamper with cards, pods or our apps, or try to get around our security.",
          "Make fake payments, or split one sale into many payments to avoid limits.",
        ]}
      />
    ),
  },
  {
    id: "suspension",
    title: "Suspending or closing accounts",
    body: (
      <p>
        You can stop using M-Tap at any time: customers by freezing or unlinking their card, merchants by returning their pod.
        We may suspend or close an account, or revoke a card, if you break these terms, if we must by law, or to protect you,
        other users or us. Where we can, we will tell you first and explain why.
      </p>
    ),
  },
  {
    id: "liability",
    title: "Our responsibility to you",
    body: (
      <>
        <p>
          We work hard to keep M-Tap running and secure, but we can’t promise it will always be available or free of errors.
          Payments also depend on Paystack, mobile money providers and mobile networks, which we don’t control.
        </p>
        <p>
          We are not responsible for losses caused by things outside our reasonable control, by you sharing your PIN, phone or
          sign-in codes, or by information you gave us that was wrong. Nothing in these terms limits any rights you have under
          the laws of Ghana that can’t be limited.
        </p>
      </>
    ),
  },
  {
    id: "changes",
    title: "Changes to these terms",
    body: (
      <p>
        We may update these terms as M-Tap changes. We will post the new version here with a new date and, for important
        changes, tell you in the Wallet, the dashboard or by SMS before they apply. If you keep using M-Tap after that, the
        new terms apply.
      </p>
    ),
  },
  {
    id: "law",
    title: "Law and disputes",
    body: (
      <p>
        These terms are governed by the laws of Ghana. If you have a complaint, contact us first and we will try to sort it
        out. If we can’t, the courts of Ghana will decide.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact us",
    body: <p>Questions about these terms? {contact}.</p>,
  },
];

export default function TermsPage() {
  return (
    <LegalDocument
      eyebrow="Legal"
      title="Terms of use"
      updated={legalDates.terms}
      intro={
        <p>
          These terms explain how M-Tap works, what you can expect from us and what we expect from you. We’ve written them to
          be read, so please do.
        </p>
      }
      sections={sections}
    />
  );
}
