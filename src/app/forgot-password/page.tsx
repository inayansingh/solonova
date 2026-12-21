import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader, SoloNovaLogo } from "@/components/layout";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { Card, CardContent, Container } from "@/components/ui";

export const metadata: Metadata = {
  title: "Forgot Password",
  description: "Request a password reset link for your SoloNova account.",
};

export default function ForgotPasswordPage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface-secondary">
      <SiteHeader />
      <main className="flex flex-1 items-center py-16">
        <Container className="flex justify-center">
          <Card className="w-full max-w-md shadow-card">
            <CardContent className="p-6 sm:p-8">
              <SoloNovaLogo href="/" />
              <h1 className="mt-6 font-serif text-2xl font-medium text-forest-deep">
                Reset your password
              </h1>
              <p className="mt-1.5 text-sm text-ink-secondary">
                Enter your email address and we will send a secure reset link.
              </p>
              <ForgotPasswordForm />
              <p className="mt-6 text-center text-sm text-ink-secondary">
                <Link
                  href="/login"
                  className="font-medium text-forest hover:text-forest-deep underline underline-offset-4"
                >
                  Back to sign in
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
