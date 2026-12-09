import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found",
};

/**
 * Replaces Next's built-in 404, which paints its own white page behind the
 * translucent header and drops the header's text below AA contrast.
 */
export default function NotFound() {
  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-16">
      <header className="max-w-2xl">
        <p className="text-sm font-medium text-accent">404</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          Page not found
        </h1>
        <p className="mt-4 text-base leading-relaxed text-muted">
          There is no page at this address. It may have moved, or the link may
          be mistyped.
        </p>
      </header>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href="/calculators"
          className="rounded-lg bg-accent px-5 py-3 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-strong"
        >
          Go to the calculators
        </Link>
        <Link
          href="/"
          className="rounded-lg border border-line px-5 py-3 text-sm font-medium text-ink transition-colors hover:border-line-strong"
        >
          Go to the home page
        </Link>
      </div>
    </div>
  );
}
