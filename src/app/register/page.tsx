import type { Metadata } from "next";
import Link from "next/link";
import { Briefcase, Users } from "lucide-react";
import { SiteFooter, SiteHeader, SoloNovaLogo } from "@/components/layout";
import {
  Alert,
  Badge,
  Card,
  CardContent,
  Container,
  LinkButton,
} from "@/components/ui";
import { BRAND } from "@/config/brand";

export const metadata: Metadata = {
  title: "Join SoloNova",
  description: `Register for ${BRAND.name} as a business or creator.`,
};

export default function RegisterPage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface-secondary">
      <SiteHeader />
      <main className="flex flex-1 items-center py-16">
        <Container className="max-w-3xl">
          <div className="text-center">
            <div className="flex justify-center">
              <SoloNovaLogo href="/" />
            </div>
            <h1 className="mt-6 font-serif text-3xl font-medium text-forest-deep sm:text-4xl">
              Join the {BRAND.name} Network
            </h1>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-ink-secondary sm:text-base">
              Choose the account type that reflects how you collaborate. A
              future-ready architecture for freelancers and marketing
              professionals is also built into the platform schema.
            </p>
          </div>

          <Alert
            variant="demo"
            title="Account creation activates in Phase 3"
            className="mt-8"
          >
            Role selection, secure authentication, creator identity/liveness
            onboarding (Phase 4) and mandatory business GSTIN onboarding (Phase
            5) are queued immediately after Phase 2.
          </Alert>

          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            <Card className="shadow-subtle">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-forest-soft text-forest">
                    <Briefcase className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <Badge variant="forest">GSTIN Required</Badge>
                </div>
                <h2 className="mt-4 font-serif text-xl font-medium text-forest-deep">
                  Business or Brand
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                  Verify your GSTIN, discover creators, evaluate intelligence,
                  compare bids and run campaigns end to end.
                </p>
                <div className="mt-5">
                  <LinkButton
                    href="/for-businesses"
                    variant="outline"
                    size="sm"
                    className="w-full"
                  >
                    Review Business Onboarding
                  </LinkButton>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-subtle">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-champagne-soft text-forest-deep">
                    <Users className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <Badge variant="champagne">Identity Verified</Badge>
                </div>
                <h2 className="mt-4 font-serif text-xl font-medium text-forest-deep">
                  Creator or Influencer
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                  Complete verification, build a professional profile, view
                  indicative pricing and apply to relevant brand briefs.
                </p>
                <div className="mt-5">
                  <LinkButton
                    href="/for-creators"
                    variant="outline"
                    size="sm"
                    className="w-full"
                  >
                    Review Creator Onboarding
                  </LinkButton>
                </div>
              </CardContent>
            </Card>
          </div>

          <p className="mt-8 text-center text-sm text-ink-secondary">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-medium text-forest hover:text-forest-deep underline underline-offset-4"
            >
              Sign in
            </Link>
          </p>
        </Container>
      </main>
      <SiteFooter />
    </div>
  );
}
