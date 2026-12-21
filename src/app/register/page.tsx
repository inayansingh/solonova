import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { SiteFooter, SiteHeader, SoloNovaLogo } from "@/components/layout";
import { RegisterForm } from "@/components/auth/register-form";
import { Card, CardContent, Container } from "@/components/ui";
import {
  getCurrentSessionProfile,
  getHomePathForRole,
} from "@/lib/supabase/auth";
import { BRAND } from "@/config/brand";

export const metadata: Metadata = {
  title: "Join SoloNova",
  description: `Register for ${BRAND.name} as a business or creator.`,
};

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string }>;
}) {
  const profile = await getCurrentSessionProfile();
  if (profile) {
    redirect(getHomePathForRole(profile.role));
  }

  const params = await searchParams;
  const defaultRole =
    params.role === "creator" || params.role === "business"
      ? params.role
      : undefined;

  return (
    <div className="flex min-h-screen flex-col bg-surface-secondary">
      <SiteHeader />
      <main className="flex flex-1 items-center py-16">
        <Container className="flex justify-center">
          <Card className="w-full max-w-xl shadow-card">
            <CardContent className="p-6 sm:p-8">
              <SoloNovaLogo href="/" />
              <h1 className="mt-6 font-serif text-3xl font-medium text-forest-deep">
                Create your {BRAND.name} account
              </h1>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
                Choose whether you are joining as a business or a creator. You
                can complete verification in the next step.
              </p>

              <RegisterForm defaultRole={defaultRole} />

              <p className="mt-6 text-center text-sm text-ink-secondary">
                Already have an account?{" "}
                <Link
                  href="/login"
                  className="font-medium text-forest hover:text-forest-deep underline underline-offset-4"
                >
                  Sign in
                </Link>
              </p>
            </CardContent>
          </Card>
        </Container>
      </main>
      <SiteFooter />
    </div>
  );
}
