import Link from "next/link";
import { CONTACT_ADDRESS, LEGAL_PAGES_UPDATED } from "../../lib/company";

/**
 * Shared layout for the privacy, cookie, terms and accessibility pages, so
 * they read as one set and change together.
 */
export function LegalPage({
  eyebrow,
  title,
  lede,
  children,
}: {
  eyebrow: string;
  title: string;
  lede: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-16">
      <header className="max-w-2xl">
        <p className="text-sm font-medium text-accent">{eyebrow}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          {title}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-muted">{lede}</p>
      </header>

      <div className="mt-10 max-w-2xl">
        {children}
        <p className="mt-12 text-sm text-faint">Last updated {LEGAL_PAGES_UPDATED}.</p>
      </div>
    </div>
  );
}

export function LegalHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mt-10 text-xl font-semibold tracking-tight text-ink first:mt-0">
      {children}
    </h2>
  );
}

export function Para({ children }: { children: React.ReactNode }) {
  return <p className="mt-4 text-base leading-relaxed text-muted">{children}</p>;
}

export function List({ children }: { children: React.ReactNode }) {
  return (
    <ul className="mt-4 flex list-disc flex-col gap-2 pl-6 text-base leading-relaxed text-muted marker:text-faint">
      {children}
    </ul>
  );
}

export function Strong({ children }: { children: React.ReactNode }) {
  return <strong className="font-semibold text-ink">{children}</strong>;
}

const LINK =
  "text-accent underline underline-offset-2 transition-colors hover:text-accent-strong";

export function InternalLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className={LINK}>
      {children}
    </Link>
  );
}

export function ExternalLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} className={LINK} rel="noopener noreferrer">
      {children}
    </a>
  );
}

export function MailLink({ address = CONTACT_ADDRESS }: { address?: string }) {
  return (
    <a href={`mailto:${address}`} className={`${LINK} break-words`}>
      {address}
    </a>
  );
}

export function Code({ children }: { children: React.ReactNode }) {
  return <code className="font-mono text-[0.9em] text-ink">{children}</code>;
}
