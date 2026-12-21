import type { Metadata } from "next";
import { CheckCircle2 } from "lucide-react";
import {
  CtaBand,
  PageHero,
  SiteFooter,
  SiteHeader,
} from "@/components/layout";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Container,
  SectionHeader,
} from "@/components/ui";

export const metadata: Metadata = {
  title: "Influencer Marketing",
  description:
    "Structured, verifiable influencer marketing workflows connecting brands and creators on SoloNova.",
};

export default function InfluencerMarketingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface-white">
      <SiteHeader />
      <main className="flex-1">
        <PageHero
          eyebrow="Influencer Marketing"
          title="Run authentic creator campaigns with operational discipline."
          description="SoloNova helps businesses discover relevant voices, compare transparent proposals and manage deliverables without fragmented manual outreach."
          primaryCta={{ label: "For Businesses", href: "/for-businesses" }}
          secondaryCta={{ label: "For Creators", href: "/for-creators" }}
        />

        <section className="py-16 sm:py-20">
          <Container>
            <SectionHeader
              eyebrow="Core Capabilities"
              title="From structured discovery to verified delivery."
            />
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {[
                {
                  title: "Discovery & Fit",
                  points: [
                    "Filter by category, niche, platform and geography",
                    "Review separate verification status badges",
                    "Shortlist and compare creators side by side",
                  ],
                },
                {
                  title: "Briefs & Bidding",
                  points: [
                    "Publish structured campaigns with objectives and deadlines",
                    "Receive creator proposals with timelines and bids",
                    "Compare bids alongside indicative pricing estimates",
                  ],
                },
                {
                  title: "Execution & Records",
                  points: [
                    "Track deliverable statuses with timestamps",
                    "Manage revision requests in a central thread",
                    "Preserve full campaign history for future planning",
                  ],
                },
              ].map((group) => (
                <Card key={group.title}>
                  <CardHeader>
                    <CardTitle className="font-serif text-xl">
                      {group.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2.5 text-sm text-ink-secondary">
                      {group.points.map((point) => (
                        <li key={point} className="flex items-start gap-2.5">
                          <CheckCircle2
                            className="mt-0.5 h-4 w-4 shrink-0 text-forest"
                            aria-hidden="true"
                          />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              ))}
            </div>
          </Container>
        </section>

        <CtaBand
          title="Bring structure to your next creator campaign."
          description="Join SoloNova as a business or creator to prepare for marketplace onboarding."
        />
      </main>
      <SiteFooter />
    </div>
  );
}
