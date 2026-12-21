import type { Metadata } from "next";
import { ShieldCheck, Sparkles, Target, Users } from "lucide-react";
import {
  CtaBand,
  PageHero,
  SiteFooter,
  SiteHeader,
} from "@/components/layout";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  Container,
  SectionHeader,
} from "@/components/ui";
import { BRAND } from "@/config/brand";

export const metadata: Metadata = {
  title: "About SoloNova",
  description:
    "SoloNova is a brand-led influencer marketing marketplace and marketing intelligence platform.",
};

const PRINCIPLES = [
  {
    icon: ShieldCheck,
    title: "Trust & Authenticity",
    description:
      "Verification flows are clearly separated and grounded in authorised providers. Identity verification is never conflated with audience authenticity.",
  },
  {
    icon: Sparkles,
    title: "Intelligence Over Guesswork",
    description:
      "Every metric displays its source, timestamp and completeness level so brands and creators make decisions with eyes open.",
  },
  {
    icon: Target,
    title: "Strategic Transparency",
    description:
      "Commercial pricing estimates show their contributing factors and confidence level. Creators retain full control over their bids.",
  },
  {
    icon: Users,
    title: "Respect for Both Sides",
    description:
      "Designed equally for businesses seeking reliable campaign outcomes and creators building sustainable professional careers.",
  },
];

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface-white">
      <SiteHeader />
      <main className="flex-1">
        <PageHero
          eyebrow={`About ${BRAND.name}`}
          title="Where Influence Meets Intelligence."
          description={`${BRAND.name} brings verified marketplace workflows, source-attributed social intelligence and transparent commercial pricing together in one disciplined platform.`}
          primaryCta={{ label: "Explore Solutions", href: "/solutions" }}
          secondaryCta={{ label: "Contact Us", href: "/contact" }}
        />

        <section className="py-16 sm:py-20">
          <Container>
            <div className="grid gap-10 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <SectionHeader
                  eyebrow="Purpose"
                  title="A technology-driven ecosystem, not a static directory."
                />
              </div>
              <div className="lg:col-span-7 space-y-4 text-base leading-relaxed text-ink-secondary">
                <p>
                  Influencer marketing in India has matured rapidly, yet the
                  operational tools surrounding it remain fragmented. Businesses
                  struggle to verify creator fit, understand fair deliverable
                  pricing and manage content approvals reliably.
                </p>
                <p>
                  At the same time, creators often lack clear commercial
                  guidance, structured briefs and a professional way to present
                  verified credentials to serious brands.
                </p>
                <p>
                  {BRAND.name} exists to unify these experiences under one
                  brand-led platform — starting with the Indian market and
                  engineered from the ground up for international expansion.
                </p>
              </div>
            </div>
          </Container>
        </section>

        <section className="border-t border-border bg-surface-secondary py-16 sm:py-20">
          <Container>
            <SectionHeader
              eyebrow="Operating Principles"
              title="What guides the SoloNova platform."
              description="Our product decisions prioritise honesty, data provenance and long-term platform integrity."
            />
            <div className="mt-10 grid gap-6 sm:grid-cols-2">
              {PRINCIPLES.map((item) => {
                const Icon = item.icon;
                return (
                  <Card key={item.title}>
                    <CardHeader>
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-forest-soft text-forest">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <CardTitle className="mt-4">{item.title}</CardTitle>
                      <CardDescription>{item.description}</CardDescription>
                    </CardHeader>
                  </Card>
                );
              })}
            </div>
          </Container>
        </section>

        <CtaBand
          title="Ready to explore the SoloNova ecosystem?"
          description="Connect with the platform as a business, creator or partner."
        />
      </main>
      <SiteFooter />
    </div>
  );
}
