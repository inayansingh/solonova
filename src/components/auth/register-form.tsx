"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Briefcase, Users } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { registerSchema } from "@/lib/validation/auth";
import { Alert, Button, Field, Input } from "@/components/ui";
import { cn } from "@/lib/utils";

export function RegisterForm({
  defaultRole,
}: {
  defaultRole?: "business" | "creator";
}) {
  const router = useRouter();
  const [role, setRole] = useState<"business" | "creator">(
    defaultRole ?? "business",
  );
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [verificationSent, setVerificationSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const parsed = registerSchema.safeParse({ fullName, email, password, role });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please check your inputs.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const callbackUrl = `${window.location.origin}/auth/callback?next=${encodeURIComponent(
        `/onboarding/role?suggested=${role}`,
      )}`;

      const { data, error: signUpError } = await supabase.auth.signUp({
        email: parsed.data.email,
        password: parsed.data.password,
        options: {
          emailRedirectTo: callbackUrl,
          data: {
            full_name: parsed.data.fullName,
            suggested_role: role,
          },
        },
      });

      if (signUpError) {
        setError(signUpError.message);
        return;
      }

      if (data.session) {
        router.push(`/onboarding/role?suggested=${role}`);
        router.refresh();
        return;
      }

      setVerificationSent(true);
    } catch {
      setError("Unable to create account right now. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (verificationSent) {
    return (
      <Alert variant="success" title="Verify your email address" className="mt-6">
        We&apos;ve sent a confirmation link to <strong>{email}</strong>. Open
        the link in your inbox to activate your SoloNova account and complete
        role setup.
      </Alert>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
      {error ? (
        <Alert variant="error" title="Registration failed">
          {error}
        </Alert>
      ) : null}

      <div>
        <p className="mb-2 text-sm font-medium text-ink-primary">
          Select Account Type <span className="text-status-error">*</span>
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setRole("business")}
            className={cn(
              "flex items-start gap-3 rounded-xl border p-4 text-left transition-colors",
              role === "business"
                ? "border-forest bg-forest-soft"
                : "border-border bg-surface-white hover:bg-surface-hover",
            )}
          >
            <Briefcase className="mt-0.5 h-5 w-5 shrink-0 text-forest" />
            <div>
              <p className="text-sm font-semibold text-forest-deep">
                Business or Brand
              </p>
              <p className="mt-0.5 text-xs text-ink-secondary">
                GSTIN verification required during onboarding.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setRole("creator")}
            className={cn(
              "flex items-start gap-3 rounded-xl border p-4 text-left transition-colors",
              role === "creator"
                ? "border-champagne bg-champagne-soft"
                : "border-border bg-surface-white hover:bg-surface-hover",
            )}
          >
            <Users className="mt-0.5 h-5 w-5 shrink-0 text-forest-deep" />
            <div>
              <p className="text-sm font-semibold text-forest-deep">
                Creator or Influencer
              </p>
              <p className="mt-0.5 text-xs text-ink-secondary">
                Identity &amp; liveness verification during onboarding.
              </p>
            </div>
          </button>
        </div>
      </div>

      <Field label="Full Name" htmlFor="reg-name" required>
        <Input
          id="reg-name"
          autoComplete="name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Your full name"
          required
        />
      </Field>

      <Field label="Email Address" htmlFor="reg-email" required>
        <Input
          id="reg-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@domain.com"
          required
        />
      </Field>

      <Field
        label="Password"
        htmlFor="reg-password"
        required
        hint="Minimum 8 characters with at least one letter and one number."
      >
        <Input
          id="reg-password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Create a strong password"
          required
        />
      </Field>

      <Button type="submit" className="w-full" size="lg" isLoading={loading}>
        Create SoloNova Account
      </Button>
    </form>
  );
}
