import { ArrowRight } from "lucide-react";
import { Badge, Container, LinkButton } from "@/components/ui";

export interface PageHeroProps {
  eyebrow: string;
  title: string;
  description: string;
  primaryCta?: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
  badge?: string;
}

export function PageHero({
  eyebrow,
  title,
  description,
  primaryCta,
  secondaryCta,
  badge,
}: PageHeroProps) {
  return (
    <section className="border-b border-border bg-surface-secondary py-16 sm:py-20 lg:py-24">
      <Container>
        <div className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-champagne">
              {eyebrow}
            </p>
            {badge ? <Badge variant="champagne">{badge}</Badge> : null}
          </div>
          <h1 className="mt-4 font-serif text-3xl font-medium leading-[1.15] tracking-tight text-forest-deep sm:text-5xl">
            {title}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-ink-secondary sm:text-lg">
            {description}
          </p>
          {primaryCta || secondaryCta ? (
            <div className="mt-8 flex flex-wrap items-center gap-3">
              {primaryCta ? (
                <LinkButton href={primaryCta.href} variant="primary" size="lg">
                  {primaryCta.label}
                  <ArrowRight className="h-4 w-4" />
                </LinkButton>
              ) : null}
              {secondaryCta ? (
                <LinkButton
                  href={secondaryCta.href}
                  variant="outline"
                  size="lg"
                >
                  {secondaryCta.label}
                </LinkButton>
              ) : null}
            </div>
          ) : null}
        </div>
      </Container>
    </section>
  );
}

export interface CtaBandProps {
  title: string;
  description: string;
  primaryLabel?: string;
  primaryHref?: string;
  secondaryLabel?: string;
  secondaryHref?: string;
}

export function CtaBand({
  title,
  description,
  primaryLabel = "Join SoloNova",
  primaryHref = "/register",
  secondaryLabel = "Contact SoloNova",
  secondaryHref = "/contact",
}: CtaBandProps) {
  return (
    <section className="border-t border-border bg-surface-white py-16 sm:py-20">
      <Container>
        <div className="rounded-2xl border border-border bg-forest-deep px-6 py-12 text-center sm:px-12 sm:py-16">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-champagne">
            Where Influence Meets Intelligence.
          </p>
          <h2 className="mx-auto mt-3 max-w-2xl font-serif text-3xl font-medium leading-tight text-white sm:text-4xl">
            {title}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-white/75 sm:text-base">
            {description}
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <LinkButton
              href={primaryHref}
              variant="champagne"
              size="lg"
              className="border-champagne bg-champagne text-forest-deep hover:bg-champagne-soft"
            >
              {primaryLabel}
              <ArrowRight className="h-4 w-4" />
            </LinkButton>
            <LinkButton
              href={secondaryHref}
              variant="outline"
              size="lg"
              className="border-white/30 bg-transparent text-white hover:bg-white/10"
            >
              {secondaryLabel}
            </LinkButton>
          </div>
        </div>
      </Container>
    </section>
  );
}
