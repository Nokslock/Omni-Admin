import type { Metadata } from "next";
import Image from "next/image";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Nav } from "../components/Nav";
import { Footer } from "../components/Footer";
import {
  APP_STORE_URL,
  PLAY_STORE_URL,
  detectPlatform,
  playStoreUrl,
} from "../lib/stores";
import { IpadRedirect } from "./IpadRedirect";

export const metadata: Metadata = {
  title: "Download the app",
  description:
    "Get Kasala on the App Store or Google Play. Open this link on your phone and it takes you straight to the right store.",
  alternates: { canonical: "/download" },
  openGraph: {
    url: "/download",
    title: "Download Kasala",
    description: "Get Kasala on the App Store or Google Play.",
  },
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function DownloadPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const platform = detectPlatform((await headers()).get("user-agent"));

  if (platform === "ios") redirect(APP_STORE_URL);
  if (platform === "android") {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(await searchParams)) {
      for (const v of Array.isArray(value) ? value : value ? [value] : []) {
        params.append(key, v);
      }
    }
    redirect(playStoreUrl(params));
  }

  return (
    <>
      <IpadRedirect href={APP_STORE_URL} />
      <Nav />
      <main className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0 bg-grid opacity-60" aria-hidden />
        <div className="absolute inset-0 hero-radial" aria-hidden />

        <div className="relative mx-auto flex max-w-3xl flex-col items-center px-5 py-20 text-center sm:py-28">
          <h1 className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
            Get Kasala on your phone
          </h1>
          <p className="mt-4 max-w-md text-pretty text-base text-fg-muted">
            Scan the code with your phone&rsquo;s camera and it opens the right store for your
            device. Or pick your store below.
          </p>

          <div className="mt-10 rounded-2xl border border-border-strong bg-bg-card p-5 shadow-sm">
            {/* QR stays dark-on-white in both themes so every scanner can read it. */}
            <div className="rounded-xl bg-white p-3">
              <Image
                src="/download-qr.svg"
                alt="QR code linking to kasalaalert.com/download"
                width={192}
                height={192}
                unoptimized
                priority
              />
            </div>
            <p className="mt-3 font-mono text-xs text-fg-muted">kasalaalert.com/download</p>
          </div>

          <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row">
            <StoreButton href={APP_STORE_URL} eyebrow="Download on the" label="App Store">
              <AppleIcon />
            </StoreButton>
            <StoreButton href={PLAY_STORE_URL} eyebrow="Get it on" label="Google Play">
              <PlayIcon />
            </StoreButton>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

function StoreButton({
  href,
  eyebrow,
  label,
  children,
}: {
  href: string;
  eyebrow: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="group inline-flex h-12 items-center gap-3 rounded-lg bg-fg pl-4 pr-5 text-bg transition-transform hover:-translate-y-0.5"
    >
      {children}
      <span className="flex flex-col items-start leading-tight">
        <span className="text-[10px] uppercase tracking-wider opacity-70">{eyebrow}</span>
        <span className="text-sm font-semibold">{label}</span>
      </span>
    </a>
  );
}

function AppleIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M17.05 12.04c-.02-2.54 2.07-3.76 2.16-3.82-1.18-1.72-3.01-1.96-3.66-1.99-1.56-.16-3.04.92-3.83.92-.8 0-2.01-.9-3.31-.88-1.7.03-3.27 1-4.14 2.52-1.77 3.07-.45 7.6 1.27 10.09.84 1.22 1.84 2.59 3.14 2.54 1.26-.05 1.74-.81 3.27-.81s1.95.81 3.29.78c1.36-.02 2.22-1.23 3.05-2.46.96-1.41 1.36-2.78 1.38-2.85-.03-.01-2.64-1.01-2.66-4.01zM14.5 4.5c.7-.85 1.17-2.03.99-3.21-1.01.04-2.24.67-2.96 1.51-.65.75-1.22 1.95-1.07 3.11 1.13.09 2.28-.57 3.04-1.41z" />
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 512 512" aria-hidden>
      <path d="M11.6 9.4C5.6 15.7 2 25.4 2 38v436c0 12.6 3.6 22.3 9.6 28.6l1.5 1.5L257.6 259v-6L13.1 8z" fill="#00D2BD" />
      <path d="M339 340l-81.4-81.4v-5.2L339 172l1.8 1L437 226c27.5 15.6 27.5 41.2 0 56.8l-96.2 53-1.8 1.2z" fill="#FFCC02" />
      <path d="M340.8 339L256 254 11.6 498.6c9 9.6 24 10.8 41 1.2l288.2-160.8" fill="#FF3D44" />
      <path d="M340.8 173L52.6 9.6c-17-9.6-32-8.4-41 1.2L256 254" fill="#00C16C" />
    </svg>
  );
}
