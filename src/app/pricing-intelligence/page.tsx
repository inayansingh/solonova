import type { Metadata } from "next";
import {
  CtaBand,
  PageHero,
  PricingPreviewCard,
  SiteFooter,
  SiteHeader,
} from "@/components/layout";
import {
  Alert,
  Container,
  SectionHeader,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui";

export const metadata: Metadata = {
  title: "Pricing Intelligence",
  description:
    "Transparent, deliverable-aware creator pricing methodology built beyond follower count.",
};

const DELIVERABLES = [
  ["Instagram Reel", "Short-form video", "Views, engagement, niche, effort"],
  ["Instagram Story", "Ephemeral sequence", "Story views, link intent, frame count"],
  ["Instagram Static Post", "Single feed post", "Reach, saves, visual production"],
  ["Instagram Carousel", "Multi-slide post", "Educational depth, saves, design effort"],
  ["Reel + Stories Package", "Combined bundle", "Multi-format synergy & cadence"],
  ["Multiple-Reel Package", "Volume series", "Continuity discount & campaign span"],
  ["UGC Video", "Brand-owned asset", "Production quality & licensing rights"],
  ["YouTube Shorts", "Short-form vertical", "Retention, views & niche relevance"],
  ["YouTube Integration", "In-video mention", "Average views, script fit & placement"],
  ["Dedicated YouTube Video", "Full feature video", "Deep production & exclusivity scope"],
  ["Monthly Creator Retainer", "Ongoing cadence", "Volume commitment & exclusivity"],
  ["Brand Ambassador Package", "Long-term alignment", "Term length, rights & category lock"],
  ["Custom Campaign Package", "Bespoke scope", "Custom brief parameters & approvals"],
];

export default function PricingIntelligencePage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface-white">
      <SiteHeader />
      <main className="flex-1">
        <PageHero
          eyebrow="Pricing Intelligence"
          title="Commercial pricing estimates that explain themselves."
          description="SoloNova calculates indicative price ranges from creator performance, deliverable format, usage rights, exclusivity and production effort — never follower count alone."
          badge="Methodology Preview"
          primaryCta={{ label: "Join SoloNova", href: "/register" }}
          secondaryCta={{ label: "Creator Intelligence", href: "/creator-intelligence" }}
        />

        <section className="py-16 sm:py-20">
          <Container>
            <div className="grid items-start gap-10 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <SectionHeader
                  eyebrow="Interactive Preview"
                  title="Explore how scope changes the pricing factors."
                  description="All AI-generated figures inside the application are labelled as indicative estimates, never guaranteed market rates. Creators always control their final bid."
                />
                <Alert variant="info" className="mt-6">
                  Registered businesses and creators can run the live
                  rules-based pricing engine with versioned model records
                  inside the SoloNova Pricing Estimator.
                </Alert>
              </div>
              <div className="lg:col-span-7">
                <PricingPreviewCard />
              </div>
            </div>

            <div className="mt-16">
              <SectionHeader
                eyebrow="Supported Formats"
                title="13 deliverable formats structured for India and global campaigns."
              />
              <div className="mt-6">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Deliverable</TableHead>
                      <TableHead>Format Type</TableHead>
                      <TableHead>Key Pricing Factors</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {DELIVERABLES.map(([name, type, factors]) => (
                      <TableRow key={name}>
                        <TableCell className="font-medium text-forest-deep">
                          {name}
                        </TableCell>
                        <TableCell className="text-ink-secondary">
                          {type}
                        </TableCell>
                        <TableCell className="text-ink-secondary">
                          {factors}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          </Container>
        </section>

        <CtaBand
          title="Align on fair commercial value before campaigns begin."
          description="Join SoloNova to stay ready for transparent deliverable pricing."
        />
      </main>
      <SiteFooter />
    </div>
  );
}
