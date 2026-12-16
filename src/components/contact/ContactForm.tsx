"use client";

import { useState, type FormEvent } from "react";
import { AlertCircle, CheckCircle2, Send } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface ContactFormValues {
  fullName: string;
  email: string;
  subject: string;
  message: string;
  website: string; // Honeypot field (kept empty by human visitors)
}

type ContactFormErrors = Partial<Record<keyof ContactFormValues, string>>;

const initialValues: ContactFormValues = {
  fullName: "",
  email: "",
  subject: "",
  message: "",
  website: "",
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateForm(values: ContactFormValues): ContactFormErrors {
  const errors: ContactFormErrors = {};

  if (!values.fullName.trim()) {
    errors.fullName = "Please enter your full name.";
  } else if (values.fullName.trim().length < 2) {
    errors.fullName = "Name must be at least 2 characters.";
  }

  if (!values.email.trim()) {
    errors.email = "Please enter your email address.";
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = "Please enter a valid email address.";
  }

  if (!values.subject.trim()) {
    errors.subject = "Please enter a subject for your enquiry.";
  }

  if (!values.message.trim()) {
    errors.message = "Please enter a message.";
  } else if (values.message.trim().length < 10) {
    errors.message = "Message must be at least 10 characters long.";
  }

  return errors;
}

export function ContactForm() {
  const [values, setValues] = useState<ContactFormValues>(initialValues);
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleFieldChange = (
    field: keyof ContactFormValues,
    value: string
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (successMessage) {
      setSuccessMessage(null);
    }
    if (submitError) {
      setSubmitError(null);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    const validationErrors = validateForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    setErrors({});
    setSubmitError(null);
    setSuccessMessage(null);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: values.fullName.trim(),
          email: values.email.trim(),
          subject: values.subject.trim(),
          message: values.message.trim(),
          website: values.website,
        }),
      });

      const payload = (await response.json()) as {
        success: boolean;
        message?: string;
        errors?: ContactFormErrors;
      };

      if (!response.ok || !payload.success) {
        if (payload.errors) {
          setErrors(payload.errors);
        }
        setSubmitError(
          payload.message ??
            "Unable to submit your enquiry right now. Please try again later."
        );
        return;
      }

      setSuccessMessage(
        payload.message ??
          "Your enquiry was accepted by the mail service. Our team will respond soon."
      );
      setValues(initialValues);
    } catch {
      setSubmitError(
        "Network error while sending your enquiry. Please check your connection and try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="border border-subtle/80 bg-espresso/60 p-6 sm:p-10 space-y-6"
    >
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-caramel">
          SEND AN ENQUIRY
        </p>
        <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-medium text-cream">
          Write to Our Team
        </h2>
        <p className="mt-2 text-sm text-muted">
          Fields marked with <span className="text-caramel">*</span> are
          required.
        </p>
      </div>

      {/* Hidden honeypot field for basic spam protection */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="contact-website">Leave this field empty</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={values.website}
          onChange={(e) => handleFieldChange("website", e.target.value)}
        />
      </div>

      {successMessage ? (
        <div
          role="status"
          aria-live="polite"
          className="border border-caramel/60 bg-obsidian/80 p-5 text-sm text-latte space-y-2"
        >
          <div className="flex items-center gap-2.5 text-caramel font-semibold">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Enquiry Submitted</span>
          </div>
          <p className="leading-relaxed text-latte/90">{successMessage}</p>
        </div>
      ) : null}

      {submitError ? (
        <div
          role="alert"
          className="border border-red-400/50 bg-obsidian/85 p-5 text-sm text-red-200 space-y-1.5"
        >
          <div className="flex items-center gap-2.5 text-red-300 font-semibold">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Submission Failed</span>
          </div>
          <p className="leading-relaxed">{submitError}</p>
        </div>
      ) : null}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {/* Full Name */}
        <div>
          <label
            htmlFor="contact-fullName"
            className="block text-xs font-semibold uppercase tracking-[0.16em] text-latte mb-2"
          >
            Full Name <span className="text-caramel">*</span>
          </label>
          <input
            id="contact-fullName"
            name="fullName"
            type="text"
            autoComplete="name"
            required
            disabled={isSubmitting}
            aria-required="true"
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={
              errors.fullName ? "contact-fullName-error" : undefined
            }
            value={values.fullName}
            onChange={(e) => handleFieldChange("fullName", e.target.value)}
            placeholder="Your full name"
            className="w-full bg-obsidian/85 border border-subtle px-4 py-3 text-sm text-cream placeholder:text-muted/70 focus:border-caramel focus:outline-none focus:ring-1 focus:ring-caramel transition-colors disabled:opacity-60"
          />
          {errors.fullName ? (
            <p
              id="contact-fullName-error"
              role="alert"
              className="mt-1.5 text-xs text-amber-400"
            >
              {errors.fullName}
            </p>
          ) : null}
        </div>

        {/* Email */}
        <div>
          <label
            htmlFor="contact-email"
            className="block text-xs font-semibold uppercase tracking-[0.16em] text-latte mb-2"
          >
            Email Address <span className="text-caramel">*</span>
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            disabled={isSubmitting}
            aria-required="true"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "contact-email-error" : undefined}
            value={values.email}
            onChange={(e) => handleFieldChange("email", e.target.value)}
            placeholder="you@example.com"
            className="w-full bg-obsidian/85 border border-subtle px-4 py-3 text-sm text-cream placeholder:text-muted/70 focus:border-caramel focus:outline-none focus:ring-1 focus:ring-caramel transition-colors disabled:opacity-60"
          />
          {errors.email ? (
            <p
              id="contact-email-error"
              role="alert"
              className="mt-1.5 text-xs text-amber-400"
            >
              {errors.email}
            </p>
          ) : null}
        </div>
      </div>

      {/* Subject */}
      <div>
        <label
          htmlFor="contact-subject"
          className="block text-xs font-semibold uppercase tracking-[0.16em] text-latte mb-2"
        >
          Subject <span className="text-caramel">*</span>
        </label>
        <input
          id="contact-subject"
          name="subject"
          type="text"
          required
          disabled={isSubmitting}
          aria-required="true"
          aria-invalid={Boolean(errors.subject)}
          aria-describedby={
            errors.subject ? "contact-subject-error" : undefined
          }
          value={values.subject}
          onChange={(e) => handleFieldChange("subject", e.target.value)}
          placeholder="Private events, wholesale beans, or general enquiry"
          className="w-full bg-obsidian/85 border border-subtle px-4 py-3 text-sm text-cream placeholder:text-muted/70 focus:border-caramel focus:outline-none focus:ring-1 focus:ring-caramel transition-colors disabled:opacity-60"
        />
        {errors.subject ? (
          <p
            id="contact-subject-error"
            role="alert"
            className="mt-1.5 text-xs text-amber-400"
          >
            {errors.subject}
          </p>
        ) : null}
      </div>

      {/* Message */}
      <div>
        <label
          htmlFor="contact-message"
          className="block text-xs font-semibold uppercase tracking-[0.16em] text-latte mb-2"
        >
          Message <span className="text-caramel">*</span>
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={5}
          required
          disabled={isSubmitting}
          aria-required="true"
          aria-invalid={Boolean(errors.message)}
          aria-describedby={
            errors.message ? "contact-message-error" : undefined
          }
          value={values.message}
          onChange={(e) => handleFieldChange("message", e.target.value)}
          placeholder="Tell us how we can help..."
          className="w-full resize-y bg-obsidian/85 border border-subtle px-4 py-3 text-sm text-cream placeholder:text-muted/70 focus:border-caramel focus:outline-none focus:ring-1 focus:ring-caramel transition-colors disabled:opacity-60"
        />
        {errors.message ? (
          <p
            id="contact-message-error"
            role="alert"
            className="mt-1.5 text-xs text-amber-400"
          >
            {errors.message}
          </p>
        ) : null}
      </div>

      <div className="pt-2">
        <Button
          type="submit"
          variant="primary"
          size="lg"
          disabled={isSubmitting}
          className="w-full sm:w-auto"
        >
          <span>{isSubmitting ? "Sending..." : "Send Message"}</span>
          <Send className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </form>
  );
}
