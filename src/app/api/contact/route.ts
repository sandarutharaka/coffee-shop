import { fail, handleApiError, ok } from "@/lib/api-response";
import {
  MailConfigurationError,
  sendContactEnquiryEmail,
} from "@/lib/mailer";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { contactSchema } from "@/lib/validations/contact";

/**
 * POST /api/contact
 * Validates customer enquiry fields, applies rate limiting and basic honeypot spam
 * protection, and forwards the enquiry via Nodemailer (Gmail SMTP).
 */
export async function POST(request: Request) {
  try {
    const clientIp = getClientIp(request);
    const rateLimit = checkRateLimit(`contact:${clientIp}`, 5, 15 * 60 * 1000);
    if (!rateLimit.allowed) {
      return fail(
        `Too many enquiries submitted recently. Please wait ${rateLimit.retryAfterSeconds} seconds before trying again.`,
        429
      );
    }

    const body: unknown = await request.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return handleApiError(parsed.error, "Please check your contact form details.");
    }

    const { fullName, email, subject, message, website } = parsed.data;

    // Honeypot triggered by automated spam bot
    if (website && website.length > 0) {
      return fail("Unable to process submission.", 400);
    }

    await sendContactEnquiryEmail({
      fullName,
      email,
      subject,
      message,
    });

    return ok(
      { accepted: true },
      "Your enquiry was accepted by the mail service. Our team will respond soon."
    );
  } catch (error) {
    if (error instanceof MailConfigurationError) {
      return fail(
        "Email service is not configured on the server yet. Please contact us directly by phone or email.",
        503
      );
    }

    if (error instanceof SyntaxError) {
      return handleApiError(error, "Invalid request payload.");
    }

    return fail(
      "Unable to send your message through the mail service right now. Please try again later.",
      502
    );
  }
}
