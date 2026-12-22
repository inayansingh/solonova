import type { Metadata } from "next";
import { CheckCircle2, Database, Layers, ShieldAlert } from "lucide-react";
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
  title: "Creator Intelligence",
  description:
    "Source-attributed creator metrics, completeness scoring, audience fit and explainable risk indicators.",
};

export default function CreatorIntelligencePage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface-white">
      <SiteHeader />
      <main className="flex-1">
        <PageHero
          eyebrow="SoloNova Intelligence"
          title="Creator insights grounded in traceable evidence."
          description="Every performance metric stored in SoloNova carries its source and last-updated timestamp. Missing data is surfaced honestly — never fabricated."
          badge="Source-Attributed Architecture"
          primaryCta={{ label: "Pricing Intelligence", href: "/pricing-intelligence" }}
          secondaryCta={{ label: "Join SoloNova", href: "/register" }}
        />

        <section className="py-16 sm:py-20">
          <Container>
            <div className="grid gap-6 md:grid-cols-3">
              {[
                {
                  icon: Database,
                  title: "Lawful Data Access",
                  desc: "Designed for official Meta APIs, authorised third-party providers, creator-submitted media kits and verified reports — no unauthorised scraping.",
                },
                {
                  icon: Layers,
                  title: "Data Completeness Score",
                  desc: "Highlights which metrics are available versus missing so confidence indicators remain transparent during campaign planning.",
                },
                {
                  icon: ShieldAlert,
                  title: "Explainable Risk Signals",
                  desc: "SoloNova never labels a creator fake from a single number. Potential anomalies explain every contributing indicator and its reliability.",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <Card key={item.title}>
                    <CardHeader>
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-forest-soft text-forest">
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
              <SectionHeader
                eyebrow="Verification Distinction"
                title="Five separate verification indicators."
                description="Identity verification never implies genuine followers or authentic audience quality."
              />
              <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {[
                  "Identity Verified",
                  "Face/Liveness Verified",
                  "Instagram Profile Connected",
                  "Social Metrics Connected",
                  "SoloNova Creator Verified",
                ].map((badge) => (
                  <li
                    key={badge}
                    className="flex items-center gap-2.5 rounded-xl border border-border bg-surface-white px-4 py-3 text-sm font-medium text-forest-deep"
                  >
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-status-success"
                      aria-hidden="true"
                    />
                    {badge}
                  </li>
                ))}
              </ul>
              <Alert variant="info" className="mt-6">
                Source-attributed creator metrics, authenticity risk indicators,
                and campaign planning tools are unified inside the SoloNova
                Intelligence workspace for registered accounts.
              </Alert>
            </div>
          </Container>
        </section>

        <CtaBand
          title="Move beyond follower-count decisions."
          description="Discover how transparent intelligence supports better partnerships."
        />
      </main>
      <SiteFooter />
    </div>
  );
}
