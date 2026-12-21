import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-surface-secondary px-4 text-center">
      <div className="w-full max-w-md rounded-2xl border border-border bg-surface-white p-8 shadow-subtle">
        <p className="text-xs font-semibold uppercase tracking-widest text-champagne">
          404
        </p>
        <h1 className="mt-3 font-serif text-2xl text-forest-deep">
          Page not found
        </h1>
        <p className="mt-2 text-sm text-ink-secondary">
          The requested SoloNova page could not be found.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center justify-center rounded-lg bg-forest px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-forest-deep"
        >
          Return home
        </Link>
      </div>
    </main>
  );
}
