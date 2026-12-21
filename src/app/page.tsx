import { BRAND } from "@/config/brand";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-surface-white text-ink-primary flex flex-col">
      <header className="border-b border-border bg-surface-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <span
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-forest text-sm font-semibold text-white"
              aria-hidden="true"
            >
              S
            </span>
            <span className="text-lg font-semibold tracking-tight text-forest-deep">
              {BRAND.name}
            </span>
          </div>
          <span className="rounded-full border border-border bg-champagne-soft px-3 py-1 text-xs font-medium text-forest-deep">
            Phase 1 Foundation
          </span>
        </div>
      </header>

      <section className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-4 py-16 sm:px-6 lg:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-champagne">
          {BRAND.tagline}
        </p>
        <h1 className="mt-4 max-w-3xl font-serif text-4xl font-medium leading-tight tracking-tight text-forest-deep sm:text-5xl">
          Great Brands Don&apos;t Just Compete. They Influence.
        </h1>
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-ink-secondary sm:text-lg">
          {BRAND.description}
        </p>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              title: "Marketplace",
              detail: "Discovery, campaigns, proposals and collaboration.",
            },
            {
              title: "Verification",
              detail: "Provider-based identity, liveness and GSTIN architecture.",
            },
            {
              title: "Intelligence",
              detail: "Source-attributed social performance and risk signals.",
            },
            {
              title: "Pricing Engine",
              detail: "Transparent, deliverable-aware commercial estimates.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-xl border border-border bg-surface-secondary p-5"
            >
              <h2 className="text-sm font-semibold text-forest-deep">
                {item.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                {item.detail}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-10 rounded-xl border border-border bg-surface-white p-5 shadow-subtle">
          <p className="text-sm text-ink-secondary">
            Environment foundation is active. The full corporate website and
            reusable design system are scheduled for{" "}
            <span className="font-medium text-forest-deep">
              Phase 2: Brand Design System and Corporate Website
            </span>
            .
          </p>
        </div>
      </section>

      <footer className="border-t border-border bg-surface-secondary">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <span>
            {BRAND.name} &mdash; {BRAND.tagline}
          </span>
          <span>Proposed domain: {BRAND.domain}</span>
        </div>
      </footer>
    </main>
  );
}
