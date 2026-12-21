import type { Metadata } from "next";
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  Calculator,
  ClipboardList,
} from "lucide-react";
import {
  CtaBand,
  PageHero,
  SiteFooter,
  SiteHeader,
} from "@/components/layout";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Container,
  LinkButton,
} from "@/components/ui";

export const metadata: Metadata = {
  title: "Solutions",
  description:
    "Explore SoloNova solutions spanning influencer marketing, creator intelligence, pricing intelligence and campaign management.",
};

const SOLUTIONS = [
  {
    icon: Briefcase,
    title: "Influencer Marketing",
    description:
      "Connect verified businesses with aligned creators across regional and national campaigns using structured briefs and transparent proposals.",
    href: "/influencer-marketing",
  },
  {
    icon: BarChart3,
    title: "Creator Intelligence",
    description:
      "Source-attributed social performance metrics, audience relevance analysis, data completeness scoring and multi-factor risk indicators.",
    href: "/creator-intelligence",
  },
  {
    icon: Calculator,
    title: "Pricing Intelligence",
    description:
      "Explainable pricing estimates across 13 deliverable formats considering views, engagement quality, niche, usage rights and exclusivity.",
    href: "/pricing-intelligence",
  },
  {
    icon: ClipboardList,
    title: "Campaign Management",
    description:
      "Dedicated collaboration workspaces tracking deliverables, content submissions, structured revisions, approvals and timestamped history.",
    href: "/campaign-management",
  },
];

export default function SolutionsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface-white">
      <SiteHeader />
      <main className="flex-1">
        <PageHero
          eyebrow="SoloNova Solutions"
          title="Four integrated capabilities built for measurable influence."
          description="Instead of stitching together spreadsheets, chat threads and opaque rate cards, SoloNova operates as one cohesive marketplace and intelligence system."
          primaryCta={{ label: "Join SoloNova", href: "/register" }}
          secondaryCta={{ label: "Contact Us", href: "/contact" }}
        />

        <section className="py-16 sm:py-20">
          <Container>
            <div className="grid gap-6 md:grid-cols-2">
              {SOLUTIONS.map((item) => {
                const Icon = item.icon;
                return (
                  <Card key={item.title} className="flex flex-col">
                    <CardHeader className="flex-1">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-forest-soft text-forest">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <CardTitle className="mt-5 font-serif text-2xl">
                        {item.title}
                      </CardTitle>
                      <CardDescription>{item.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <LinkButton href={item.href} variant="outline" size="sm">
                        Explore {item.title}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </LinkButton>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </Container>
        </section>

        <CtaBand
          title="Choose the experience designed for your role."
          description="Explore dedicated workflows tailored for businesses and creators."
          primaryLabel="For Businesses"
          primaryHref="/for-businesses"
          secondaryLabel="For Creators"
          secondaryHref="/for-creators"
        />
      </main>
      <SiteFooter />
    </div>
  );
}
