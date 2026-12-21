import type { Metadata } from "next";
import { Building2, CheckCircle2, FileCheck2, Search } from "lucide-react";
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
  title: "For Businesses",
  description:
    "How businesses register, verify GSTIN, discover creators, compare bids and run campaigns on SoloNova.",
};

export default function ForBusinessesPage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface-white">
      <SiteHeader />
      <main className="flex-1">
        <PageHero
          eyebrow="For Businesses & Brands"
          title="Discover genuine talent. Price with clarity. Deliver with control."
          description="SoloNova equips brands and marketing teams with verified creator discovery, transparent pricing intelligence and structured campaign execution."
          primaryCta={{ label: "Register Your Business", href: "/register?role=business" }}
          secondaryCta={{ label: "Explore Solutions", href: "/solutions" }}
        />

        <section className="py-16 sm:py-20">
          <Container>
            <SectionHeader
              eyebrow="Business Onboarding"
              title="Built around mandatory GSTIN verification."
              description="Format checks are never presented as authoritative verification. Verified badges appear only after an authorised provider confirms the record."
            />
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {[
                {
                  icon: Building2,
                  title: "Business Profile",
                  desc: "Submit legal name, trading name, GSTIN, industry, website and authorised contact information.",
                },
                {
                  icon: FileCheck2,
                  title: "GSTIN Verification Workflow",
                  desc: "Distinguishes Not Submitted, Format Invalid, Pending Verification, Verified, Failed and Manual Review Required.",
                },
                {
                  icon: Search,
                  title: "Marketplace Access",
                  desc: "Search creators, review separate verification badges, compare bids against indicative pricing and manage approvals.",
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
              <h3 className="font-serif text-2xl font-medium text-forest-deep">
                Key capabilities for marketing teams
              </h3>
              <ul className="mt-5 grid gap-3 text-sm text-ink-primary sm:grid-cols-2">
                {[
                  "Create structured draft or published campaigns",
                  "Receive proposals, bids and timelines from creators",
                  "Shortlist and compare creators side by side",
                  "Review content, request revisions and approve deliverables",
                  "Track campaign progress and deliverable completion",
                  "Access source-attributed analytics and insights",
                ].map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-status-success"
                      aria-hidden="true"
                    />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
              <Alert variant="info" className="mt-6">
                Business authentication and GSTIN verification onboarding wire
                up in Phases 3 and 5.
              </Alert>
            </div>
          </Container>
        </section>

        <CtaBand
          title="Bring intelligence and trust to your creator campaigns."
          description="Register interest or get in touch with SoloNova."
          primaryLabel="Register Business"
          primaryHref="/register?role=business"
        />
      </main>
      <SiteFooter />
    </div>
  );
}
