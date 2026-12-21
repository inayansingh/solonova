import type { Metadata } from "next";
import { CheckCircle2 } from "lucide-react";
import {
  CtaBand,
  PageHero,
  SiteFooter,
  SiteHeader,
} from "@/components/layout";
import {
  Alert,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Container,
  SectionHeader,
} from "@/components/ui";

export const metadata: Metadata = {
  title: "Campaign Management",
  description:
    "Manage briefs, content submissions, revisions, approvals and campaign status histories on SoloNova.",
};

const STATUSES = [
  "Not Started",
  "In Progress",
  "Submitted",
  "Under Review",
  "Revision Requested",
  "Approved",
  "Published",
  "Completed",
];

export default function CampaignManagementPage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface-white">
      <SiteHeader />
      <main className="flex-1">
        <PageHero
          eyebrow="Campaign Management"
          title="One workspace for briefs, revisions and final approvals."
          description="Once a creator is selected, SoloNova shifts seamlessly into a dedicated collaboration workspace where every file, link, revision and approval is timestamped."
          primaryCta={{ label: "Explore For Businesses", href: "/for-businesses" }}
          secondaryCta={{ label: "Join SoloNova", href: "/register" }}
        />

        <section className="py-16 sm:py-20">
          <Container>
            <SectionHeader
              eyebrow="Deliverable Lifecycle"
              title="Eight explicit statuses keeping everyone aligned."
            />
            <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {STATUSES.map((status, index) => (
                <div
                  key={status}
                  className="rounded-xl border border-border bg-surface-secondary p-4"
                >
                  <p className="text-xs font-semibold text-champagne">
                    0{index + 1}
                  </p>
                  <p className="mt-1.5 text-sm font-semibold text-forest-deep">
                    {status}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="font-serif text-xl">
                    Collaboration Workspace
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2.5 text-sm text-ink-secondary">
                    {[
                      "Central campaign brief, agreed price and deadlines",
                      "Content uploads for videos, images, links and captions",
                      "Validated file types and protected storage access",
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
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="font-serif text-xl">
                    Review &amp; Revision History
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2.5 text-sm text-ink-secondary">
                    {[
                      "Structured revision instructions with version tracking",
                      "Clear creator resubmission and response flow",
                      "Timestamped approval records for campaign reporting",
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
                </CardContent>
              </Card>
            </div>

            <Alert variant="info" className="mt-8">
              Note on payments: real payment processing, escrow and financial
              settlement are intentionally deferred from the initial prototype.
              The database architecture supports adding them cleanly later.
            </Alert>
          </Container>
        </section>

        <CtaBand
          title="Replace scattered spreadsheets with structured workflows."
          description="Prepare to manage campaigns end to end inside SoloNova."
        />
      </main>
      <SiteFooter />
    </div>
  );
}
