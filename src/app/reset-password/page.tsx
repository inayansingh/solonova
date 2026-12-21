import type { Metadata } from "next";
import { SiteFooter, SiteHeader, SoloNovaLogo } from "@/components/layout";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { Card, CardContent, Container } from "@/components/ui";

export const metadata: Metadata = {
  title: "Set New Password",
  description: "Set a new password for your SoloNova account.",
};

export default function ResetPasswordPage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface-secondary">
      <SiteHeader />
      <main className="flex flex-1 items-center py-16">
        <Container className="flex justify-center">
          <Card className="w-full max-w-md shadow-card">
            <CardContent className="p-6 sm:p-8">
              <SoloNovaLogo href="/" />
              <h1 className="mt-6 font-serif text-2xl font-medium text-forest-deep">
                Choose a new password
              </h1>
              <p className="mt-1.5 text-sm text-ink-secondary">
                Update your SoloNova password to continue securely.
              </p>
              <ResetPasswordForm />
            </CardContent>
          </Card>
        </Container>
      </main>
      <SiteFooter />
    </div>
  );
}
