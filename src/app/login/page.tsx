import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader, SoloNovaLogo } from "@/components/layout";
import {
  Alert,
  Button,
  Card,
  CardContent,
  Container,
  Field,
  Input,
} from "@/components/ui";
import { BRAND } from "@/config/brand";

export const metadata: Metadata = {
  title: "Login",
  description: `Sign in to your ${BRAND.name} account.`,
};

export default function LoginPage() {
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

              <Alert variant="demo" title="Authentication connects in Phase 3" className="mt-5">
                This is the corporate website entry screen for Phase 2. Secure
                Supabase authentication, session persistence and protected role
                routes will be enabled in Phase 3.
              </Alert>

              <form className="mt-6 space-y-4">
                <Field label="Email Address" htmlFor="login-email">
                  <Input
                    id="login-email"
                    type="email"
                    placeholder="you@domain.com"
                    disabled
                  />
                </Field>
                <Field label="Password" htmlFor="login-password">
                  <Input
                    id="login-password"
                    type="password"
                    placeholder="••••••••"
                    disabled
                  />
                </Field>
                <Button type="button" className="w-full" disabled>
                  Sign In (Available in Phase 3)
                </Button>
              </form>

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
