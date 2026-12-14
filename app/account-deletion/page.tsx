import type { Metadata } from "next";
import Link from "next/link";
import { Nav } from "../components/Nav";
import { Footer } from "../components/Footer";
import { RequestForm } from "./RequestForm";

export const metadata: Metadata = {
  title: "Delete your account",
  description:
    "Request that your Kasala account and personal data be permanently deleted. Required by Google Play for app developers.",
  alternates: { canonical: "/account-deletion" },
  openGraph: {
    url: "/account-deletion",
    title: "Delete your Kasala account",
    description:
      "Request permanent deletion of your Kasala account and associated data.",
  },
};

export default function AccountDeletionPage() {
  return (
    <>
      <Nav />
      <main className="mx-auto max-w-3xl px-5 py-16 sm:py-20">
        <header className="mb-10 border-b border-border pb-8">
          <nav className="mb-4 text-xs text-fg-muted">
            <Link href="/" className="hover:text-fg">
              ← Back to home
            </Link>
          </nav>
          <h1 className="text-4xl font-semibold tracking-tight">
            Delete your account
          </h1>
          <p className="mt-3 text-base leading-relaxed text-fg-muted">
            We respect your right to leave Kasala at any time. Submit the form
            below and we&rsquo;ll deactivate your account. You then have 30
            days to change your mind by signing back in; after that it&rsquo;s
            permanently deleted.
          </p>
        </header>

        <section className="mb-10 grid gap-6 sm:grid-cols-2">
          <div className="rounded-2xl border border-border bg-bg-card p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-fg-muted">
              <CheckIcon />
              What gets deleted
            </h2>
            <ul className="mt-4 ml-5 list-disc space-y-1.5 text-sm leading-relaxed text-fg">
              <li>Your profile (name, email, phone number) and photo</li>
              <li>Saved places, family membership and shared location</li>
              <li>Alert preferences and devices linked to your account</li>
              <li>Your comments, likes and feedback on reports</li>
              <li>
                Your identity check: the details we kept, and your ID photos and
                selfie held by our verification partner, Didit
              </li>
              <li>Your saved bank account, and any we unlocked</li>
              <li>
                Any Kasala Coins and earnings left in your wallet (withdraw your
                earnings before you delete)
              </li>
              <li>Your name and phone number on the reports you filed</li>
            </ul>
          </div>

          <div className="rounded-2xl border border-border bg-bg-card p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-fg-muted">
              <ArchiveIcon />
              What we may retain
            </h2>
            <ul className="mt-4 ml-5 list-disc space-y-1.5 text-sm leading-relaxed text-fg">
              <li>
                Your reports, without your name (the safety map relies on them)
              </li>
              <li>
                A limited record (your name, contact details and the reports you
                filed) for 12 months after deletion, so we can answer lawful
                requests from authorities
              </li>
              <li>
                Payment and payout records we&rsquo;re legally required to keep,
                including the name, email address and bank account a payout was
                made to
              </li>
              <li>Aggregated, non-identifying analytics</li>
            </ul>
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-bg-card p-6 sm:p-8">
          <h2 className="text-lg font-semibold tracking-tight">Submit a request</h2>
          <p className="mt-1.5 text-sm text-fg-muted">
            Fill this in with the email you used to sign up. You can also do this
            yourself in the app, under Profile &rarr; Delete account.
          </p>
          <div className="mt-7">
            <RequestForm />
          </div>
        </section>

        <section className="mt-10 rounded-lg border border-border bg-bg-elev/40 px-4 py-3 text-sm text-fg-muted">
          Prefer email? Write to{" "}
          <a href="mailto:Support@kasalaalert.com" className="font-medium text-fg hover:underline">
            Support@kasalaalert.com
          </a>{" "}
          from your account email and we&rsquo;ll handle it manually.
        </section>

        <section className="mt-10 border-t border-border pt-6 text-sm text-fg-muted">
          See also our{" "}
          <Link href="/privacy" className="font-medium text-fg hover:underline">
            Privacy Policy
          </Link>{" "}
          and{" "}
          <Link href="/terms" className="font-medium text-fg hover:underline">
            Terms of Service
          </Link>
          .
        </section>
      </main>
      <Footer />
    </>
  );
}

function CheckIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-danger" aria-hidden>
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6M14 11v6" />
    </svg>
  );
}

function ArchiveIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-ok" aria-hidden>
      <polyline points="21 8 21 21 3 21 3 8" />
      <rect x="1" y="3" width="22" height="5" />
      <line x1="10" y1="12" x2="14" y2="12" />
    </svg>
  );
}
