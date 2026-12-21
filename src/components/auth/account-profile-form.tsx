"use client";

import { useState, type FormEvent } from "react";
import { updateProfileAction } from "@/app/actions/auth";
import type { SessionProfile } from "@/lib/supabase/auth";
import {
  Alert,
  Button,
  Card,
  CardContent,
  Field,
  Input,
  Select,
} from "@/components/ui";

export function AccountProfileForm({ profile }: { profile: SessionProfile }) {
  const [fullName, setFullName] = useState(profile.fullName);
  const [phone, setPhone] = useState(profile.phone);
  const [city, setCity] = useState(profile.city);
  const [state, setState] = useState(profile.state);
  const [country, setCountry] = useState(profile.country || "India");
  const [preferredLanguage, setPreferredLanguage] = useState(
    profile.preferredLanguage || "English",
  );
  const [emailNotifications, setEmailNotifications] = useState(
    profile.emailNotifications,
  );
  const [status, setStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus(null);
    setSaving(true);

    const result = await updateProfileAction({
      fullName,
      phone,
      city,
      state,
      country,
      preferredLanguage,
      emailNotifications,
    });

    if (result.error) {
      setStatus({ type: "error", message: result.error });
    } else {
      setStatus({ type: "success", message: "Profile details saved." });
    }
    setSaving(false);
  }

  return (
    <Card>
      <CardContent className="p-6">
        {status ? (
          <Alert
            variant={status.type === "success" ? "success" : "error"}
            className="mb-5"
          >
            {status.message}
          </Alert>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Email Address" htmlFor="acct-email">
              <Input id="acct-email" value={profile.email} disabled />
            </Field>
            <Field label="Full Name" htmlFor="acct-name" required>
              <Input
                id="acct-name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </Field>
            <Field label="Mobile Number" htmlFor="acct-phone">
              <Input
                id="acct-phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91"
              />
            </Field>
            <Field label="Preferred Language" htmlFor="acct-lang">
              <Select
                id="acct-lang"
                value={preferredLanguage}
                onChange={(e) => setPreferredLanguage(e.target.value)}
              >
                <option value="English">English</option>
                <option value="Hindi">Hindi</option>
                <option value="Punjabi">Punjabi</option>
                <option value="Marathi">Marathi</option>
                <option value="Tamil">Tamil</option>
                <option value="Telugu">Telugu</option>
                <option value="Bengali">Bengali</option>
              </Select>
            </Field>
            <Field label="City" htmlFor="acct-city">
              <Input
                id="acct-city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Mumbai, Chandigarh, Bengaluru..."
              />
            </Field>
            <Field label="State" htmlFor="acct-state">
              <Input
                id="acct-state"
                value={state}
                onChange={(e) => setState(e.target.value)}
              />
            </Field>
            <Field label="Country" htmlFor="acct-country" required>
              <Input
                id="acct-country"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                required
              />
            </Field>
          </div>

          <label className="flex items-center gap-3 rounded-lg border border-border bg-surface-secondary px-4 py-3 text-sm text-ink-primary">
            <input
              type="checkbox"
              checked={emailNotifications}
              onChange={(e) => setEmailNotifications(e.target.checked)}
              className="h-4 w-4 rounded border-border accent-forest"
            />
            Receive important campaign, verification and account email alerts
          </label>

          <Button type="submit" isLoading={saving}>
            Save Changes
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
