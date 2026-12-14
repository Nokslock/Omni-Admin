import type { Metadata } from "next";
import Link from "next/link";
import { Nav } from "../components/Nav";
import { Footer } from "../components/Footer";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Kasala Alert collects, uses, shares, and protects your personal information when you use our application.",
  alternates: { canonical: "/privacy" },
  openGraph: {
    url: "/privacy",
    title: "Privacy Policy — Kasala",
    description:
      "How Kasala Alert collects, uses, shares, and protects your personal information.",
  },
};

const SUPPORT = "support@kasalaalert.com";

export default function PrivacyPage() {
  return (
    <>
      <Nav />
      <main className="mx-auto max-w-3xl px-5 py-16 sm:py-20">
        <header className="mb-10 border-b border-border pb-8">
          <nav className="mb-4 text-xs text-fg-muted">
            <Link href="/" className="hover:text-fg">← Back to home</Link>
          </nav>
          <h1 className="text-4xl font-semibold tracking-tight">Privacy Policy</h1>
          <p className="mt-2 text-sm text-fg-muted">
            Last updated: 24 November 2026 · Effective immediately for new users, and from 24
            December 2026 for existing users
          </p>
        </header>

        <article className="space-y-10 text-[15px] leading-relaxed text-fg">
          <p>
            This Privacy Policy explains how Kasala Alert (&ldquo;we,&rdquo; &ldquo;our,&rdquo; or
            &ldquo;us&rdquo;) collects, uses, shares, and protects your personal information when
            you use the Kasala Alert mobile application, this website and related services
            (collectively, the &ldquo;App&rdquo; or &ldquo;Service&rdquo;). It should be read with
            our <Link href="/terms" className="underline hover:text-fg-muted">Terms of Use</Link>.
          </p>

          <div className="rounded-lg border border-border bg-bg-card px-4 py-4 text-sm">
            <p className="font-semibold">In short</p>
            <Bullets items={[
              "We use your location to show and send you alerts about what's happening nearby",
              "Reports you file show your display name and photo, unless you signed up as an anonymous reporter. Your phone number and email are never shown to other users",
              "We never sell your data, and advertisers never receive it",
              "Payments go through Apple or Google. We never see your card details",
              "Kasala Pro and withdrawals need an ID and selfie check by our partner Didit. We keep only your name, date of birth and document details, never the photos",
              "Withdrawals are paid by bank transfer in Africa. If you withdraw, we keep your bank name, account number and account name. Payouts in other countries are coming soon",
              "You can download your data or delete your account in the App at any time",
            ]} />
          </div>

          <Section title="1. Who We Are and How to Contact Us">
            <p>
              Kasala Alert is a community safety platform that lets people report dangers and
              receive alerts about incidents near them. We are the data controller for personal
              information collected through the App.
            </p>
            <InfoTable
              rows={[
                { label: "Company", value: "Kasala Alert" },
                { label: "Email", value: <Mail /> },
                { label: "Primary Jurisdiction", value: "Nigeria" },
                { label: "Account Deletion", value: <Link href="/account-deletion" className="hover:underline">kasalaalert.com/account-deletion</Link> },
              ]}
            />
          </Section>

          <Section title="2. Information We Collect">
            <SubHeading>2.1 Your account</SubHeading>
            <Bullets items={[
              "Display name, or an anonymous reporter name if you choose one",
              "Email address and password (the password is stored only in hashed form by our authentication provider)",
              "Phone number",
              "Profile photo, if you add one",
              "Your referral code, and who referred you, if anyone",
            ]} />

            <SubHeading>2.2 What you submit</SubHeading>
            <Bullets items={[
              "Incident reports: type, location, address, time, photo, note (Kasala Pro), and the confirmation you give that the incident is real",
              "Confirmations, likes, comments, and the comments you report",
              "Missing-person requests, including the person's name, age, sex, description, photo, last-seen place, and your contact number (which you can keep private)",
              "Sightings you report, and your location with them if you choose to include it",
              "Ad requests: business name, logo or banner, ad text, link, and the business's contact phone and email",
              "Messages you send to support",
            ]} />

            <SubHeading>2.3 Location</SubHeading>
            <p>With your permission, we collect:</p>
            <Bullets items={[
              "Precise location while you use the App, and in the background if you allow it, so alerts keep working when the App is closed",
              "Your country, worked out from your location or device settings, to show broadcasts meant for your country",
              "Saved places you add (such as home or work) and the alert radius around them",
              "If you join a family group and turn sharing on, your latest location, shared with that group",
            ]} />
            <p>
              You can withdraw location permission at any time in your device settings; the App
              will then do less.
            </p>

            <SubHeading>2.4 Your devices and settings</SubHeading>
            <Bullets items={[
              "Device name, platform (iOS or Android), an app-generated device identifier, and which device is your location device",
              "Push notification token",
              "Your alert settings: radius, muted incident types, minimum severity, sound, quiet hours, hidden-details mode, weekly digest, language, distance unit and time zone",
              "Crash and diagnostic information from your device's operating system, where you allow it",
            ]} />

            <SubHeading>2.5 Purchases, coins, gifts and payouts</SubHeading>
            <Bullets items={[
              "Kasala Pro: your plan, whether you're in a free trial, and when it renews or ends",
              "Coin purchases: the product, store and transaction reference. Apple or Google handle payment; we never receive your card details",
              "Your coin and earnings balances and history: purchases, the gifts you send and receive (which gift, for which report, and when), earnings, withdrawals and refunds",
              "For withdrawals: the payouts you request (amount, date, status and any transfer reference), with your verified name, your email address and the bank details they were paid to",
              "If you add a bank account: the bank's name, your account number, the account name, the country, when you added it, and whether our team has confirmed the name. We check the account name against your verified name. We never ask for your card number, PIN, online banking password or BVN",
              "If our team unlocks your bank account so you can add another: the old account's details, when it was unlocked, by whom and why",
            ]} />

            <SubHeading>2.6 Identity verification (Kasala Pro and withdrawals)</SubHeading>
            <p>
              To use Kasala Pro (including Pro we give you) and to withdraw earnings, you verify your
              identity with our verification partner, Didit. You photograph an ID document and take
              a selfie. Didit checks that the document is genuine and compares your face with its
              photo, which means processing <strong>biometric data</strong> (your facial features),
              a special category of personal data. We ask for your explicit consent on the
              verification screen before the check starts.
            </p>
            <Bullets items={[
              "Kasala receives and keeps only: the outcome of the check, your full name, date of birth, the type of document and the country that issued it, and the reason if a check is declined",
              "The photos of your document, your selfie and your document number stay with Didit. Kasala never stores them",
              "We use the verified name to check that your bank account is in your name, and to confirm that Pro members are real adults",
              "We use the country that issued your document to decide whether you can be paid by bank transfer",
              "Your verified details are visible to you and to staff who handle payouts and fraud, never to other users",
            ]} />
          </Section>

          <Section title="3. How We Use Your Information">
            <Bullets items={[
              "Create and run your account, and keep it secure (including the two-device limit)",
              "Show incidents near you, on the map, in Alerts and in the digest, and send push alerts and the weekly digest",
              "Verify reports, prevent false reports, and switch off instant verification where reports turn out to be false",
              "Check that Kasala Pro members are real adults, and that payouts go to the right person (identity verification)",
              "Run community features: comments, likes, gifts, family sharing, saved places and missing-person broadcasts. When you receive a gift, we tell you which gift it was",
              "Process Kasala Pro, coin purchases, gifts, earnings and withdrawals, and prevent payment fraud and money laundering",
              "Pay withdrawals by bank transfer: compare your account name with your verified name automatically when you add it, and have our team check the name the bank shows before sending money. If an account is refused, you can ask a person to review it",
              "Review ad requests, contact advertisers, and show ads to users without Pro. Ads are chosen by your country only, never by your profile or behaviour",
              "Moderate content, investigate reports of abuse, and suspend accounts that break our Terms",
              "Answer support requests and tell you about important changes",
              "Understand how the App is used so we can improve it",
              "Meet legal obligations, including tax and financial record-keeping, and respond to lawful requests",
            ]} />

            <SubHeading>Legal bases (EU/UK users)</SubHeading>
            <Bullets items={[
              "Contract — to provide the App, Pro, coins, gifts and payouts you ask for",
              "Consent — precise and background location, push notifications, and family location sharing. You can withdraw it at any time",
              "Explicit consent — the identity check, which uses biometric data. You can withdraw it by asking us to erase your check; Pro features and withdrawals then stop until you verify again",
              "Legitimate interests — keeping the App safe and reliable, preventing fraud and abuse, and showing non-personalised ads",
              "Legal obligation — financial records, identity checks for payouts, and lawful requests",
            ]} />
          </Section>

          <Section title="4. How We Share Your Information">
            <p className="font-medium">We do not sell your personal information.</p>

            <SubHeading>4.1 With other users</SubHeading>
            <Bullets items={[
              "Incident reports are visible to everyone in the App, with their location, address, photo and time. Your display name and profile photo appear on reports and comments you post; if you signed up as an anonymous reporter, only your reporter name is shown",
              "Your phone number, email and exact location are never shown on your reports",
              "When you send a gift, the person receiving it is told which gift it was, but not who sent it",
              "Family members see your location only while you share it with them",
              "Approved missing-person broadcasts are public in the App. Sightings and private contact numbers are seen only by our team",
            ]} />

            <SubHeading>4.2 With service providers</SubHeading>
            <p>
              We use providers who process data on our behalf, under contracts that stop them using
              it for their own purposes:
            </p>
            <InfoTable
              rows={[
                { label: "Supabase", value: "Database, sign-in, file storage and server functions" },
                { label: "Google Firebase", value: "Delivering push notifications" },
                { label: "Google Maps Platform", value: "Maps and place search" },
                { label: "RevenueCat", value: "Managing Kasala Pro subscriptions and coin purchases" },
                { label: "Apple and Google", value: "App distribution, payments, and turning locations into street names on your device" },
                { label: "Didit", value: "Identity verification for Kasala Pro and withdrawals. It processes the photo of your ID document and your selfie, including your facial features, and keeps them until we ask it to erase them" },
                { label: "Tremendous", value: "Not in use at the moment. Payouts outside Africa are planned through Tremendous; when they open it would receive your name, email address and the payout amount, and handle the payout method you choose under its own privacy policy" },
              ]}
            />

            <p>
              To pay a withdrawal, our team also gives your account name, account number, bank and
              the amount to the bank we send the transfer from and to your bank. Banks handle this
              information under their own privacy policies and the law.
            </p>

            <SubHeading>4.3 Advertisers</SubHeading>
            <p>
              Advertisers do not receive any information about you. If you advertise with us, your
              business details are used to review and run your ad; your contact details are never
              shown in the ad.
            </p>

            <SubHeading>4.4 For legal reasons and safety</SubHeading>
            <p>
              We may disclose information to the police, regulators or courts where the law
              requires it, or where we believe it is needed to protect someone&rsquo;s life,
              safety or rights — for example, to help find a missing person.
            </p>

            <SubHeading>4.5 Business transfers</SubHeading>
            <p>
              If we are involved in a merger, acquisition or sale of assets, your information may
              be transferred. We will tell you before it becomes subject to a different privacy
              policy.
            </p>
          </Section>

          <Section title="5. Data Retention">
            <Bullets items={[
              "Account data: while your account is open",
              "Deleting your account: it is deactivated straight away (signed out everywhere, alerts stopped, location sharing ended) and permanently erased after 30 days, unless you restore it by signing back in",
              "After erasure: your profile, photo, devices, family links, saved places, comments, likes and confirmations are deleted. Incident reports you filed stay on the map without your name or phone number",
              "We keep a limited record of an erased account (name, email, phone and account dates) for 12 months, to deal with fraud, disputes and lawful requests, then delete it",
              "Saved bank account: while your account is open. You can't remove it in the App; ask us to unlock it. Accounts we unlock are kept as a record until your account is erased",
              "Coin, gift, earnings, purchase and payout records are kept, unlinked from your profile, for as long as tax and anti-money-laundering law requires. Payout records still show who was paid: the name, email address, bank, account number and account name used",
              "Identity checks: we keep the outcome and your verified details while your account is open. When your account is erased, we delete them and ask Didit to erase your document photos and selfie. You can ask us to do this sooner",
              "Location: we keep only your latest position for alerts and family sharing, not a history",
              "Push tokens are removed when you sign out or remove a device",
              "Data under a legal hold may be kept longer",
            ]} />
          </Section>

          <Section title="6. Your Rights and Choices">
            <SubHeading>6.1 In the App</SubHeading>
            <Bullets items={[
              "Download a copy of your data (Settings → Download my data)",
              "Edit your name, phone number and photo",
              "Turn off notifications, the weekly digest, sounds, or hide alert details",
              "Stop sharing your location with family, or remove a device",
              "Block other users",
              "Delete your account (Settings → Delete account)",
            ]} />

            <SubHeading>6.2 Nigeria (NDPA 2023)</SubHeading>
            <p>
              Under the Nigeria Data Protection Act 2023, you have the right to be informed, to
              access, correct and delete your data, to restrict or object to processing, to data
              portability, and to withdraw consent. You may complain to the Nigeria Data Protection
              Commission.
            </p>

            <SubHeading>6.3 EU and UK (GDPR / UK GDPR)</SubHeading>
            <Bullets items={[
              "Access, rectification, erasure, restriction and data portability",
              "Object to processing based on legitimate interests",
              "Withdraw consent at any time, without affecting earlier processing",
              "Complain to your data protection authority (for example, the ICO in the UK)",
            ]} />

            <SubHeading>6.4 California (CCPA/CPRA)</SubHeading>
            <Bullets items={[
              "Know what personal information we collect, use and disclose",
              "Delete and correct your personal information",
              "Opt out of sale or sharing — we do not sell or share personal information for advertising",
              "Not be discriminated against for using these rights",
            ]} />

            <SubHeading>6.5 How to ask</SubHeading>
            <p>
              Email <Mail />. We acknowledge requests within 72 hours and respond within 30 days
              (or as the law requires). We may ask you to confirm your identity first.
            </p>
          </Section>

          <Section title="7. Location Data — Special Notice">
            <Bullets items={[
              "Precise location is only collected with your permission, and you can turn it off at any time",
              "Only your location device shares your location; a second signed-in device does not",
              "Location is never sold, and never shared with advertisers",
              "A report is pinned where you are when you send it, and that spot is visible to everyone — keep this in mind before reporting from your home",
              "Family location sharing is off until you turn it on, and you can stop at any time",
            ]} />
          </Section>

          <Section title="8. Data Security">
            <Bullets items={[
              "Encryption in transit (TLS/HTTPS) and at rest",
              "Row-level access rules so each account can read only what it's allowed to",
              "Staff access limited to what their role needs, with suspended staff locked out",
              "Payout records and bank details seen only by our administrators, and verified identity details and private contact numbers only by our payout and moderation teams. Other users can't read any of these. The App shows you only the last 4 digits of your account number",
            ]} />
            <p>
              No system is completely secure. If a breach puts your rights at risk, we will tell
              you and the relevant authorities as the law requires (within 72 hours where GDPR,
              UK GDPR or the NDPA apply).
            </p>
          </Section>

          <Section title="9. International Transfers">
            <p>
              We are based in Nigeria, and our service providers may process data in other
              countries, including the United States and the EU. Where the law requires it, we use
              safeguards such as standard contractual clauses for these transfers.
            </p>
          </Section>

          <Section title="10. Children's Privacy">
            <p>
              The App is not intended for anyone under 18. We do not knowingly collect personal
              information from children. Missing-person broadcasts may include details of a missing
              child, submitted by a parent or guardian for the child&rsquo;s safety; these are
              reviewed by our moderators and taken off the public feed once the case is closed. If you believe a child
              has given us their information, contact <Mail />.
            </p>
          </Section>

          <Section title="11. Cookies and This Website">
            <p>
              The App uses local storage on your device to keep you signed in and remember your
              settings. This website uses only the cookies it needs to work (such as keeping staff
              signed in to the admin area), and does not use advertising cookies.
            </p>
          </Section>

          <Section title="12. Third-Party Links">
            <p>
              Ads and some content link to other websites. Their owners have their own privacy
              policies, and we are not responsible for them.
            </p>
          </Section>

          <Section title="13. Changes to This Privacy Policy">
            <p>
              We may update this Privacy Policy as the law, our practices or the App change. For
              material changes, we will give at least 30 days&rsquo; notice in the App and/or by
              email before they take effect.
            </p>
          </Section>

          <Section title="14. Contact Us">
            <p>
              If you have questions, requests, or concerns about this Privacy Policy or how we
              handle your personal data, contact:
            </p>
            <InfoTable
              rows={[
                { label: "Company", value: "Kasala Alert" },
                { label: "Email", value: <Mail /> },
                { label: "Response time", value: "Within 30 days (72 hours to acknowledge)" },
              ]}
            />
          </Section>
        </article>
      </main>
      <Footer />
    </>
  );
}

function Mail() {
  return (
    <a href={`mailto:${SUPPORT}`} className="hover:underline">
      {SUPPORT}
    </a>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-3 text-xl font-semibold tracking-tight text-fg">{title}</h2>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

function SubHeading({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="mt-4 text-sm font-semibold uppercase tracking-wider text-fg-muted">
      {children}
    </h3>
  );
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="ml-5 list-disc space-y-1 text-fg">
      {items.map((it) => (
        <li key={it}>{it}</li>
      ))}
    </ul>
  );
}

function InfoTable({ rows }: { rows: { label: string; value: React.ReactNode }[] }) {
  return (
    <dl className="mt-3 divide-y divide-border overflow-hidden rounded-lg border border-border">
      {rows.map((r) => (
        <div key={r.label} className="flex gap-4 px-4 py-2.5 text-sm">
          <dt className="w-36 shrink-0 font-medium text-fg-muted">{r.label}</dt>
          <dd className="text-fg">{r.value}</dd>
        </div>
      ))}
    </dl>
  );
}
