import type { Metadata } from "next";

import { Bullets, LegalDocument, type LegalSection } from "@/components/legal/legal-document";
import { company, legalDates } from "@/lib/company";

export const metadata: Metadata = {
  title: "Privacy policy — M-Tap",
  description: "What information M-Tap collects, why, who we share it with and the choices you have.",
};

const contact = (
  <>
    email <a href={`mailto:${company.email}`} className="underline hover:text-black">{company.email}</a> or call{" "}
    <a href={company.phoneHref} className="underline hover:text-black">{company.phoneDisplay}</a>
  </>
);

const sections: LegalSection[] = [
  {
    id: "who",
    title: "Who we are",
    body: (
      <p>
        M-Tap is run by {company.name} in {company.country}. We decide how your information is used for M-Tap, so we are
        responsible for it under Ghana’s Data Protection Act, 2012 (Act 843).
      </p>
    ),
  },
  {
    id: "collect",
    title: "What we collect",
    body: (
      <>
        <p><strong className="text-black">If you carry an M-Tap card:</strong></p>
        <Bullets
          items={[
            "Your mobile money number and network.",
            "Your name, if you add it in the Wallet. We use it to greet you there. We don’t ask for your email address: your phone number is your account.",
            "Your card’s ID, which links the card to your number.",
            "Your payments: amount, shop, date and time, and whether they succeeded.",
            "Your settings, such as your daily limit and whether your card is frozen.",
            "The codes we send you by SMS to sign in, kept only until they expire.",
          ]}
        />
        <p><strong className="text-black">If you run a shop on M-Tap:</strong></p>
        <Bullets
          items={[
            "Your business name and details, and the names and phone numbers of the owner and staff who use the dashboard. We don’t ask for email addresses.",
            "The owner’s Ghana Card number, and your TIN if you have one, so we can confirm who you are before your shop takes payments.",
            "The bank or mobile money account where you are paid.",
            "Your pods: where they are registered, when they are online, and the payments they take.",
          ]}
        />
        <p><strong className="text-black">When you use our websites and apps:</strong></p>
        <Bullets
          items={[
            "Basic technical details, such as your IP address and browser, which our servers record to keep the service secure.",
            "Sign-in cookies that keep you signed in. We don’t use advertising cookies.",
          ]}
        />
        <p>We never see or store your mobile money PIN. You enter it only on your own phone, with your mobile money provider.</p>
      </>
    ),
  },
  {
    id: "use",
    title: "How we use it",
    body: (
      <Bullets
        items={[
          "To link your card and process the payments you approve.",
          "To pay merchants their share of each payment.",
          "To sign you in and keep your account secure.",
          "To spot and stop fraud and misuse, for example by freezing a card after repeated unanswered prompts.",
          "To meet our legal duties, such as keeping financial records and answering lawful requests from authorities.",
          "To support you when you contact us, and to improve M-Tap using combined figures that don’t identify you.",
        ]}
      />
    ),
  },
  {
    id: "share",
    title: "Who we share it with",
    body: (
      <>
        <p>We don’t sell your information. We share only what each party needs to do its job:</p>
        <Bullets
          items={[
            "Paystack, our payment partner, and your mobile money provider, to process payments and pay merchants.",
            "The shop you pay, which sees the amount, time and mobile network of your payment, but not your number.",
            "Africa’s Talking, which sends our SMS codes.",
            "The companies that host our systems and databases.",
            "Authorities, when the law requires it.",
          ]}
        />
        <p>
          Some of these companies store information outside Ghana. When they do, we make sure it is protected to the
          standard Ghana’s law requires.
        </p>
      </>
    ),
  },
  {
    id: "keep",
    title: "How long we keep it",
    body: (
      <p>
        We keep your information while your card or shop account is active. After that we keep payment records for as long
        as the law requires for financial records, then delete them or remove anything that identifies you. Sign-in codes are
        deleted when they expire.
      </p>
    ),
  },
  {
    id: "security",
    title: "Keeping it safe",
    body: (
      <p>
        We use encrypted connections, signed sign-in sessions, limits on repeated attempts, and checks that stop old or copied
        taps from being reused. Only staff who need your information to do their jobs can see it, and their actions are
        logged.
      </p>
    ),
  },
  {
    id: "ghana-card",
    title: "Your Ghana Card number",
    body: (
      <>
        <p>We treat your Ghana Card number as sensitive and handle it with extra care:</p>
        <Bullets
          items={[
            "We use it only to confirm who owns a shop. We never use it for marketing and never sell or share it, except with authorities when the law requires.",
            "We store it encrypted, so it can’t be read from our database or backups without a separate key.",
            "Our apps and staff tools show only the last four digits.",
            "Staff can see the full number only to check your identity. They must give a reason, and every view is recorded.",
            "We keep it while your shop account is open, and afterwards only as long as the law requires.",
          ]}
        />
      </>
    ),
  },
  {
    id: "rights",
    title: "Your rights",
    body: (
      <>
        <p>Under Ghana’s Data Protection Act, you can ask us to:</p>
        <Bullets
          items={[
            "Tell you what information we hold about you and give you a copy.",
            "Correct information that is wrong.",
            "Delete information we no longer need, or stop using it for a purpose you object to.",
          ]}
        />
        <p>
          To make a request, {contact}. We may ask you to confirm who you are first. If you’re not happy with our answer, you
          can complain to Ghana’s Data Protection Commission.
        </p>
      </>
    ),
  },
  {
    id: "children",
    title: "Children",
    body: (
      <p>
        M-Tap is meant for people who hold their own mobile money account. We don’t knowingly collect information from
        children under 18 without a parent or guardian’s permission.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: (
      <p>
        We’ll update this policy when the way we handle information changes, and post the new version here with a new date.
        For important changes, we’ll tell you in the Wallet, the dashboard or by SMS.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact us",
    body: <p>Questions about your privacy? {contact}.</p>,
  },
];

export default function PrivacyPage() {
  return (
    <LegalDocument
      eyebrow="Legal"
      title="Privacy policy"
      updated={legalDates.privacy}
      intro={
        <p>
          This policy explains what information M-Tap collects when you use our cards, pods, websites and apps, why we need
          it, and what you can do about it.
        </p>
      }
      sections={sections}
    />
  );
}
