import {
  ArrowRight,
  BarChart3,
  Briefcase,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  FileSearch,
  Layers,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import {
  CtaBand,
  PricingPreviewCard,
  SiteFooter,
  SiteHeader,
} from "@/components/layout";
import {
  Alert,
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Container,
  LinkButton,
  SectionHeader,
} from "@/components/ui";
import { BRAND } from "@/config/brand";

const THREE_PILLARS = [
  {
    icon: Briefcase,
    title: "SoloNova Marketplace",
    description:
      "A structured environment where verified businesses discover creators, publish detailed briefs, compare bids and run collaborations end to end.",
    href: "/solutions",
    cta: "Explore Marketplace",
  },
  {
    icon: ShieldCheck,
    title: "Verification Architecture",
    description:
      "Separate, provider-based verification tracks for creator identity, face/liveness checks and mandatory business GSTIN validation.",
    href: "/for-businesses",
    cta: "How Verification Works",
  },
  {
    icon: BarChart3,
    title: "SoloNova Intelligence",
    description:
      "Source-attributed performance metrics, data completeness scoring, audience fit analysis and transparent deliverable pricing guidance.",
    href: "/creator-intelligence",
    cta: "Explore Intelligence",
  },
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Register & Verify",
    description:
      "Businesses complete mandatory GSTIN onboarding. Creators complete identity, liveness and social profile verification through authorised providers.",
  },
  {
    step: "02",
    title: "Discover with Intelligence",
    description:
      "Evaluate creators using source-attributed metrics, niche alignment, data freshness and completeness — never follower count alone.",
  },
  {
    step: "03",
    title: "Estimate & Align Pricing",
    description:
      "Use the SoloNova pricing engine to compare deliverable scope, usage rights, exclusivity and bid ranges before committing budget.",
  },
  {
    step: "04",
    title: "Collaborate & Deliver",
    description:
      "Manage briefs, content uploads, structured revisions, approvals and timestamped deliverable statuses inside one workspace.",
  },
];

const CAMPAIGN_STAGES = [
  "Not Started",
  "In Progress",
  "Submitted",
  "Under Review",
  "Revision Requested",
  "Approved",
  "Published",
  "Completed",
];

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface-white text-ink-primary">
      <SiteHeader />

      <main className="flex-1">
        {/* 1. Hero Section */}
        <section className="relative overflow-hidden border-b border-border bg-surface-white">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-champagne/40 to-transparent"
          />
          <Container className="py-16 sm:py-24 lg:py-28">
            <div className="grid items-center gap-12 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-champagne">
                  {BRAND.tagline}
                </p>
                <h1 className="mt-5 font-serif text-4xl font-medium leading-[1.1] tracking-tight text-forest-deep sm:text-5xl lg:text-[3.5rem]">
                  Great Brands Don&apos;t Just Compete. They Influence.
                </h1>
                <p className="mt-6 max-w-2xl text-base leading-relaxed text-ink-secondary sm:text-lg">
                  {BRAND.description}
                </p>
                <div className="mt-9 flex flex-wrap items-center gap-3">
                  <LinkButton href="/solutions" variant="primary" size="lg">
                    Explore SoloNova
                    <ArrowRight className="h-4 w-4" />
                  </LinkButton>
                  <LinkButton href="/register" variant="outline" size="lg">
                    Join the Network
                  </LinkButton>
                </div>
                <p className="mt-6 text-xs text-ink-muted">
                  Designed for India&apos;s creator ecosystem &middot; Architected
                  for international expansion
                </p>
              </div>

              {/* Architectural Platform Overview Card */}
              <div className="lg:col-span-5">
                <div className="rounded-2xl border border-border bg-surface-secondary p-6 shadow-card sm:p-7">
                  <div className="flex items-center justify-between border-b border-border pb-4">
                    <span className="text-xs font-semibold uppercase tracking-[0.16em] text-forest-deep">
                      Platform Architecture
                    </span>
                    <Badge variant="champagne">Brand-Led Ecosystem</Badge>
                  </div>
                  <div className="mt-5 space-y-3.5">
                    {[
                      {
                        label: "Verified Identity & Business Layer",
                        meta: "Separate identity, liveness & GSTIN tracks",
                      },
                      {
                        label: "Source-Attributed Social Intelligence",
                        meta: "Metric source & freshness always visible",
                      },
                      {
                        label: "Deliverable Pricing Intelligence",
                        meta: "13 formats, usage rights & exclusivity aware",
                      },
                      {
                        label: "End-to-End Collaboration Workspace",
                        meta: "Structured briefs, revisions & approvals",
                      },
                    ].map((row) => (
                      <div
                        key={row.label}
                        className="rounded-xl border border-border bg-surface-white px-4 py-3.5"
                      >
                        <div className="flex items-start gap-3">
                          <CheckCircle2
                            className="mt-0.5 h-4 w-4 shrink-0 text-forest"
                            aria-hidden="true"
                          />
                          <div>
                            <p className="text-sm font-medium text-forest-deep">
                              {row.label}
                            </p>
                            <p className="mt-0.5 text-xs text-ink-secondary">
                              {row.meta}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </Container>
        </section>

        {/* 2. Brand Introduction */}
        <section className="border-b border-border bg-surface-secondary py-16 sm:py-20">
          <Container>
            <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-6">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-champagne">
                  About {BRAND.name}
                </p>
                <h2 className="mt-3 font-serif text-3xl font-medium leading-tight text-forest-deep sm:text-4xl">
                  Built to bring rigour, clarity and intelligence to creator
                  marketing.
                </h2>
              </div>
              <div className="lg:col-span-6">
                <p className="text-base leading-relaxed text-ink-secondary">
                  {BRAND.name} is designed as a complete marketing technology
                  platform rather than a simple directory. By combining verified
                  identities, transparent data attribution, pricing intelligence
                  and disciplined campaign execution, brands and creators work
                  from shared clarity rather than guesswork.
                </p>
              </div>
            </div>
          </Container>
        </section>

        {/* 3. Problem Statement */}
        <section className="py-16 sm:py-20 lg:py-24">
          <Container>
            <SectionHeader
              eyebrow="The Challenge"
              title="Why influencer marketing breaks down without intelligence."
              description="Both brands and creators navigate fragmented information, opaque pricing and manual collaboration workflows."
            />

            <div className="mt-10 grid gap-6 md:grid-cols-2">
              <Card className="bg-surface-white">
                <CardHeader>
                  <Badge variant="forest" className="w-fit">
                    For Businesses
                  </Badge>
                  <CardTitle className="mt-3 font-serif text-2xl">
                    High effort, low visibility
                  </CardTitle>
                  <CardDescription>
                    Evaluating suitability and commercial value across scattered
                    profiles slows down every campaign.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3 text-sm text-ink-primary">
                    {[
                      "Difficulty distinguishing authentic engagement from vanity metrics.",
                      "Unclear audience relevance for regional and niche campaigns.",
                      "No transparent baseline for pricing Reels, Stories or usage rights.",
                      "Spreadsheets and chat threads replacing structured approvals.",
                    ].map((point) => (
                      <li key={point} className="flex items-start gap-2.5">
                        <span
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-forest"
                          aria-hidden="true"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card className="bg-surface-white">
                <CardHeader>
                  <Badge variant="champagne" className="w-fit">
                    For Creators
                  </Badge>
                  <CardTitle className="mt-3 font-serif text-2xl">
                    Undervalued craft, unclear briefs
                  </CardTitle>
                  <CardDescription>
                    Talented creators spend more time negotiating blindly than
                    producing strong work.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3 text-sm text-ink-primary">
                    {[
                      "Uncertainty around pricing deliverables, licensing and exclusivity.",
                      "Limited ways to present verified credentials professionally.",
                      "Difficulty finding brand briefs aligned with their true niche.",
                      "Ambiguous revision expectations and delayed feedback cycles.",
                    ].map((point) => (
                      <li key={point} className="flex items-start gap-2.5">
                        <span
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-champagne"
                          aria-hidden="true"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>
          </Container>
        </section>

        {/* 4. Platform Overview (Three Connected Experiences) */}
        <section className="border-y border-border bg-surface-secondary py-16 sm:py-20 lg:py-24">
          <Container>
            <SectionHeader
              eyebrow="The Ecosystem"
              title="One platform connecting discovery, trust and intelligence."
              description="Every capability shares a single design language, permission model and relational data foundation."
              align="center"
            />
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {THREE_PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <Card key={pillar.title} className="flex flex-col">
                    <CardHeader className="flex-1">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-forest-soft text-forest">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <CardTitle className="mt-5 font-serif text-2xl">
                        {pillar.title}
                      </CardTitle>
                      <CardDescription className="mt-2">
                        {pillar.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <LinkButton
                        href={pillar.href}
                        variant="ghost"
                        size="sm"
                        className="px-0 text-forest hover:bg-transparent hover:text-forest-deep"
                      >
                        {pillar.cta}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </LinkButton>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </Container>
        </section>

        {/* 5. Creator Intelligence Section */}
        <section className="py-16 sm:py-20 lg:py-24">
          <Container>
            <div className="grid items-center gap-12 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <SectionHeader
                  eyebrow="Creator Intelligence"
                  title="Evaluate performance with full source attribution."
                  description="SoloNova never invents missing audience data or labels a creator fake from a single signal. Every insight records its source, freshness timestamp and data completeness."
                />
                <ul className="mt-6 space-y-3 text-sm text-ink-primary">
                  {[
                    "Clearly distinguishes platform API data, authorised third-party data and creator submissions.",
                    "Separate verification badges — identity verification never implies audience authenticity.",
                    "Explains contributing indicators whenever potential risk signals are flagged.",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-forest"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-8">
                  <LinkButton href="/creator-intelligence" variant="outline">
                    Explore Creator Intelligence
                    <ArrowRight className="h-4 w-4" />
                  </LinkButton>
                </div>
              </div>

              <div className="lg:col-span-6">
                <Card className="overflow-hidden shadow-card">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface-secondary px-5 py-3.5">
                    <span className="text-xs font-semibold uppercase tracking-[0.14em] text-forest-deep">
                      Intelligence Profile Structure
                    </span>
                    <Badge variant="champagne">Demonstration Preview</Badge>
                  </div>
                  <CardContent className="p-5 sm:p-6 space-y-4">
                    <div className="grid gap-3 sm:grid-cols-2">
                      {[
                        {
                          label: "Data Source",
                          value: "Tagged per metric",
                          icon: FileSearch,
                        },
                        {
                          label: "Completeness",
                          value: "Weighted coverage score",
                          icon: Layers,
                        },
                        {
                          label: "Audience Fit",
                          value: "Niche & geo alignment",
                          icon: Compass,
                        },
                        {
                          label: "Risk Signals",
                          value: "Multi-factor explanation",
                          icon: ShieldCheck,
                        },
                      ].map((tile) => {
                        const Icon = tile.icon;
                        return (
                          <div
                            key={tile.label}
                            className="rounded-xl border border-border bg-surface-secondary p-4"
                          >
                            <Icon
                              className="h-4 w-4 text-forest"
                              aria-hidden="true"
                            />
                            <p className="mt-2.5 text-xs text-ink-muted">
                              {tile.label}
                            </p>
                            <p className="mt-0.5 text-sm font-semibold text-forest-deep">
                              {tile.value}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                    <Alert variant="demo">
                      Illustrative schema preview only. Live metrics connect via
                      official Meta APIs, authorised providers or creator-submitted
                      reports in Phase 6.
                    </Alert>
                  </CardContent>
                </Card>
              </div>
            </div>
          </Container>
        </section>

        {/* 6. AI Pricing Intelligence Section */}
        <section className="border-y border-border bg-surface-secondary py-16 sm:py-20 lg:py-24">
          <Container>
            <div className="grid items-center gap-12 lg:grid-cols-12">
              <div className="order-2 lg:order-1 lg:col-span-7">
                <PricingPreviewCard />
              </div>
              <div className="order-1 lg:order-2 lg:col-span-5">
                <SectionHeader
                  eyebrow="Pricing Intelligence"
                  title="Commercial pricing built beyond follower count."
                  description="SoloNova separates creator reach, engagement quality, deliverable format, usage rights and exclusivity so both sides see why an indicative range moves."
                />
                <p className="mt-4 text-sm leading-relaxed text-ink-secondary">
                  Creators always retain control of their final bid. Businesses
                  can compare proposals alongside documented, versioned pricing
                  estimates.
                </p>
                <div className="mt-7">
                  <LinkButton href="/pricing-intelligence" variant="primary">
                    Learn About Pricing Engine
                    <ArrowRight className="h-4 w-4" />
                  </LinkButton>
                </div>
              </div>
            </div>
          </Container>
        </section>

        {/* 7. Campaign Management Section */}
        <section className="py-16 sm:py-20 lg:py-24">
          <Container>
            <SectionHeader
              eyebrow="Campaign Management"
              title="Every collaboration tracked from brief to completion."
              description="Structured status transitions with timestamps, revision history and clear accountability across every deliverable."
            />
            <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {CAMPAIGN_STAGES.map((stage, idx) => (
                <div
                  key={stage}
                  className="rounded-xl border border-border bg-surface-secondary p-4"
                >
                  <p className="text-xs font-semibold text-champagne">
                    0{idx + 1}
                  </p>
                  <p className="mt-1.5 text-sm font-semibold text-forest-deep">
                    {stage}
                  </p>
                </div>
              ))}
            </div>
            <div className="mt-8">
              <LinkButton href="/campaign-management" variant="outline">
                Explore Campaign Management
                <ArrowRight className="h-4 w-4" />
              </LinkButton>
            </div>
          </Container>
        </section>

        {/* 8 & 9. Business & Creator Benefits */}
        <section className="border-y border-border bg-surface-secondary py-16 sm:py-20 lg:py-24">
          <Container>
            <div className="grid gap-8 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-forest-soft text-forest">
                    <Briefcase className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <CardTitle className="mt-4 font-serif text-2xl">
                    Built for Businesses &amp; Brands
                  </CardTitle>
                  <CardDescription>
                    Move from fragmented outreach to verifiable, repeatable
                    influencer programmes.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <ul className="space-y-2.5 text-sm text-ink-primary">
                    {[
                      "Mandatory GSTIN business onboarding for marketplace trust.",
                      "Filter creators by niche, location, views, verification and fit.",
                      "Compare proposals against SoloNova indicative pricing.",
                      "Review content, request revisions and record approvals cleanly.",
                    ].map((benefit) => (
                      <li key={benefit} className="flex items-start gap-2.5">
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-status-success"
                          aria-hidden="true"
                        />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                  <LinkButton href="/for-businesses" variant="primary" size="sm">
                    Explore For Businesses
                  </LinkButton>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-champagne-soft text-forest-deep">
                    <Users className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <CardTitle className="mt-4 font-serif text-2xl">
                    Built for Creators
                  </CardTitle>
                  <CardDescription>
                    Present your profile professionally, understand your value and
                    collaborate with verified brands.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <ul className="space-y-2.5 text-sm text-ink-primary">
                    {[
                      "Clear multi-step onboarding with distinct verification badges.",
                      "Legal identity stays private while you control your public brand.",
                      "Indicative deliverable pricing guidance — you control your final bid.",
                      "Central workspace for briefs, uploads, revisions and timelines.",
                    ].map((benefit) => (
                      <li key={benefit} className="flex items-start gap-2.5">
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-status-success"
                          aria-hidden="true"
                        />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                  <LinkButton href="/for-creators" variant="outline" size="sm">
                    Explore For Creators
                  </LinkButton>
                </CardContent>
              </Card>
            </div>
          </Container>
        </section>

        {/* 10. How the Platform Works */}
        <section className="py-16 sm:py-20 lg:py-24">
          <Container>
            <SectionHeader
              eyebrow="Workflow"
              title="How SoloNova works."
              description="Four disciplined stages linking identity, intelligence, commercial clarity and execution."
            />
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {WORKFLOW_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="rounded-xl border border-border bg-surface-white p-6"
                >
                  <span className="font-serif text-3xl font-medium text-champagne">
                    {item.step}
                  </span>
                  <h3 className="mt-3 text-base font-semibold text-forest-deep">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </Container>
        </section>

        {/* 11. Technology & Intelligence Section */}
        <section className="border-t border-border bg-surface-secondary py-16 sm:py-20">
          <Container>
            <SectionHeader
              eyebrow="Technology & Governance"
              title="Designed for transparency, security and scale."
              description="SoloNova keeps provider integrations modular, verification data isolated and AI recommendations explainable."
            />
            <div className="mt-10 grid gap-5 sm:grid-cols-3">
              {[
                {
                  icon: ShieldCheck,
                  title: "Privacy by Architecture",
                  body: "Sensitive verification metadata is strictly separated from public creator and business profiles.",
                },
                {
                  icon: Sparkles,
                  title: "Explainable AI Layer",
                  body: "Provider-independent AI interfaces designed for structured outputs, confidence indicators and clear caveats.",
                },
                {
                  icon: ClipboardCheck,
                  title: "Auditability Built In",
                  body: "Versioned pricing inputs, timestamped approvals and protected administrative review logs.",
                },
              ].map((tech) => {
                const Icon = tech.icon;
                return (
                  <div
                    key={tech.title}
                    className="rounded-xl border border-border bg-surface-white p-6"
                  >
                    <Icon
                      className="h-5 w-5 text-forest"
                      aria-hidden="true"
                    />
                    <h3 className="mt-4 text-base font-semibold text-forest-deep">
                      {tech.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                      {tech.body}
                    </p>
                  </div>
                );
              })}
            </div>
          </Container>
        </section>

        {/* 12. Contact CTA */}
        <CtaBand
          title="Build more authentic, intelligent collaborations with SoloNova."
          description="Explore how SoloNova structures creator discovery, pricing clarity and campaign execution for brands and creators."
          primaryLabel="Join SoloNova"
          primaryHref="/register"
          secondaryLabel="Get in Touch"
          secondaryHref="/contact"
        />
      </main>

      {/* 13. Footer */}
      <SiteFooter />
    </div>
  );
}
