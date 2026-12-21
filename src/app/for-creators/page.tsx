import type { Metadata } from "next";
import { CheckCircle2, ScanFace, ShieldCheck, UserCheck } from "lucide-react";
import {
  CtaBand,
  PageHero,
  SiteFooter,
  SiteHeader,
} from "@/components/layout";
import {
  Alert,
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  Container,
  SectionHeader,
} from "@/components/ui";

export const metadata: Metadata = {
  title: "For Creators",
  description:
    "How creators verify their identity, protect private details, understand deliverable pricing and collaborate with brands on SoloNova.",
};

export default function ForCreatorsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface-white">
      <SiteHeader />
      <main className="flex-1">
        <PageHero
          eyebrow="For Creators"
          title="Present your work professionally. Price with confidence."
          description="SoloNova helps creators stand out with verified credentials, understand indicative deliverable value and manage brand collaborations in one calm workspace."
          primaryCta={{ label: "Join as a Creator", href: "/register?role=creator" }}
          secondaryCta={{ label: "Pricing Intelligence", href: "/pricing-intelligence" }}
        />

        <section className="py-16 sm:py-20">
          <Container>
            <SectionHeader
              eyebrow="Creator Verification"
              title="Privacy-first, guided multi-step onboarding."
              description="Your legal name is used strictly for authorised verification. You control your separate public display name and portfolio."
            />
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {[
                {
                  icon: UserCheck,
                  title: "Identity Verification",
                  desc: "Designed for authorised verification providers with informed consent. SoloNova never captures or stores raw Aadhaar biometrics.",
                },
                {
                  icon: ScanFace,
                  title: "Face & Liveness Check",
                  desc: "Tracked as a separate workflow with explicit statuses from Not Started through Verified or Manual Review Required.",
                },
                {
                  icon: ShieldCheck,
                  title: "Social Profile & Portfolio",
                  desc: "Submit your Instagram handle, portfolio links, niche, language and previous collaborations — updatable anytime.",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <Card key={item.title}>
                    <CardHeader>
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-champagne-soft text-forest-deep">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <CardTitle className="mt-4">{item.title}</CardTitle>
                      <CardDescription>{item.desc}</CardDescription>
                    </CardHeader>
                  </Card>
                );
              })}
            </div>

            <div className="mt-12 rounded-2xl border border-border bg-surface-secondary p-6 sm:p-8">
              <h3 className="font-serif text-2xl font-medium text-forest-deep">
                What creators gain on SoloNova
              </h3>
              <ul className="mt-5 grid gap-3 text-sm text-ink-primary sm:grid-cols-2">
                {[
                  "Professional creator profile with distinct verification badges",
                  "Indicative pricing guidance — full control over your final bid",
                  "Discover campaigns filtered by platform, niche and budget",
                  "Submit proposals, timelines and portfolio examples easily",
                  "Central workspace for briefs, uploads and revision requests",
                  "Clear data attribution protecting you from unfair single-metric labels",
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
              <Alert variant="info" className="mt-6">
                Creator authentication and the guided multi-step onboarding
                wizard launch in Phases 3 and 4.
              </Alert>
            </div>
          </Container>
        </section>

        <CtaBand
          title="Build a verified creator profile designed for serious brands."
          description="Join SoloNova to prepare for creator onboarding."
          primaryLabel="Join as Creator"
          primaryHref="/register?role=creator"
        />
      </main>
      <SiteFooter />
    </div>
  );
}
