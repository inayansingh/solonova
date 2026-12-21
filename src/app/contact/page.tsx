import type { Metadata } from "next";
import { Mail, MapPin } from "lucide-react";
import { PageHero, SiteFooter, SiteHeader } from "@/components/layout";
import { ContactForm } from "@/components/layout/contact-form";
import { Container } from "@/components/ui";
import { BRAND } from "@/config/brand";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Connect with SoloNova for business enquiries, creator onboarding questions or platform partnerships.",
};

export default function ContactPage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface-white">
      <SiteHeader />
      <main className="flex-1">
        <PageHero
          eyebrow={`Contact ${BRAND.name}`}
          title="Let’s build more intelligent collaborations."
          description="Reach out with questions regarding brand onboarding, creator verification or the SoloNova platform roadmap."
        />

        <section className="py-16 sm:py-20">
          <Container>
            <div className="grid gap-10 lg:grid-cols-12">
              <div className="space-y-6 lg:col-span-4">
                <div className="rounded-xl border border-border bg-surface-secondary p-6">
                  <div className="flex items-start gap-3">
                    <Mail className="mt-0.5 h-5 w-5 text-forest" aria-hidden="true" />
                    <div>
                      <h2 className="text-sm font-semibold text-forest-deep">
                        General Enquiries
                      </h2>
                      <p className="mt-1 text-sm text-ink-secondary">
                        {BRAND.email}
                      </p>
                      <p className="mt-1 text-xs text-ink-muted">
                        Proposed domain: {BRAND.domain}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-border bg-surface-secondary p-6">
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-5 w-5 text-forest" aria-hidden="true" />
                    <div>
                      <h2 className="text-sm font-semibold text-forest-deep">
                        Initial Market
                      </h2>
                      <p className="mt-1 text-sm text-ink-secondary">
                        {BRAND.initialMarket} (architected for international
                        expansion)
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-8">
                <ContactForm />
              </div>
            </div>
          </Container>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
