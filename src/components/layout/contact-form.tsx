"use client";

import { useState, type FormEvent } from "react";
import { z } from "zod";
import {
  Alert,
  Button,
  Card,
  CardContent,
  Field,
  Input,
  Select,
  Textarea,
} from "@/components/ui";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name."),
  email: z.string().trim().email("Please enter a valid email address."),
  role: z.enum(["business", "creator", "agency", "other"]),
  message: z
    .string()
    .trim()
    .min(10, "Please share a brief message (at least 10 characters)."),
});

type ContactErrors = Partial<Record<keyof z.infer<typeof contactSchema>, string>>;

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("business");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<ContactErrors>({});
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = contactSchema.safeParse({ name, email, role, message });

    if (!result.success) {
      const nextErrors: ContactErrors = {};
      for (const issue of result.error.issues) {
        const key = issue.path[0] as keyof ContactErrors;
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setErrors(nextErrors);
      setSubmitted(false);
      return;
    }

    setErrors({});
    setSubmitted(true);
  }

  return (
    <Card className="shadow-card">
      <CardContent className="p-6 sm:p-8">
        {submitted ? (
          <Alert variant="success" title="Enquiry Validated">
            Thank you for reaching out to SoloNova. Your enquiry passed
            validation. Automated email dispatch is currently disabled—please
            send urgent requests directly to{" "}
            <a href="mailto:hello@solonova.ai" className="underline">
              hello@solonova.ai
            </a>
            .
          </Alert>
        ) : null}

        <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Full Name" htmlFor="contact-name" required error={errors.name}>
              <Input
                id="contact-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                hasError={Boolean(errors.name)}
              />
            </Field>
            <Field label="Email Address" htmlFor="contact-email" required error={errors.email}>
              <Input
                id="contact-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                hasError={Boolean(errors.email)}
              />
            </Field>
          </div>

          <Field label="I am reaching out as a" htmlFor="contact-role" required>
            <Select
              id="contact-role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="business">Business or Brand</option>
              <option value="creator">Creator or Influencer</option>
              <option value="agency">Marketing Agency / Partner</option>
              <option value="other">Other Enquiry</option>
            </Select>
          </Field>

          <Field
            label="Message"
            htmlFor="contact-message"
            required
            error={errors.message}
          >
            <Textarea
              id="contact-message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell us how you'd like to collaborate with SoloNova."
              hasError={Boolean(errors.message)}
            />
          </Field>

          <Button type="submit" size="lg" className="w-full sm:w-auto">
            Send Enquiry
          </Button>
          <p className="text-xs text-ink-muted">
            Enquiries are validated locally. For immediate support, contact
            hello@solonova.ai.
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
