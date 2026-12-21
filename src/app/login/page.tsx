import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { SiteFooter, SiteHeader, SoloNovaLogo } from "@/components/layout";
import { LoginForm } from "@/components/auth/login-form";
import { Alert, Card, CardContent, Container } from "@/components/ui";
import {
  getCurrentSessionProfile,
  getHomePathForRole,
} from "@/lib/supabase/auth";
import { BRAND } from "@/config/brand";

export const metadata: Metadata = {
  title: "Login",
  description: `Sign in to your ${BRAND.name} account.`,
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const profile = await getCurrentSessionProfile();
  if (profile) {
    redirect(getHomePathForRole(profile.role));
  }

  const params = await searchParams;

  return (
    <div className="flex min-h-screen flex-col bg-surface-secondary">
      <SiteHeader />
      <main className="flex flex-1 items-center py-16">
        <Container className="flex justify-center">
          <Card className="w-full max-w-md shadow-card">
            <CardContent className="p-6 sm:p-8">
              <SoloNovaLogo href="/" />
              <h1 className="mt-6 font-serif text-2xl font-medium text-forest-deep">
                Sign in to {BRAND.name}
              </h1>
              <p className="mt-1.5 text-sm text-ink-secondary">
                Access your marketplace, verification status and intelligence
                workspace.
              </p>

              {params.error === "auth_callback_failed" ? (
                <Alert variant="error" className="mt-5">
                  The verification or reset link could not be validated. Please
                  try signing in or request a new link.
                </Alert>
              ) : null}

              <LoginForm nextPath={params.next} />

              <p className="mt-6 text-center text-sm text-ink-secondary">
                New to {BRAND.name}?{" "}
                <Link
                  href="/register"
                  className="font-medium text-forest hover:text-forest-deep underline underline-offset-4"
                >
                  Create an account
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
