import nodemailer from "nodemailer";

export interface ContactEmailPayload {
  fullName: string;
  email: string;
  subject: string;
  message: string;
}

export class MailConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MailConfigurationError";
  }
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function stripHeaderLineBreaks(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

/**
 * Sends a contact enquiry through Gmail SMTP using a Gmail App Password.
 * Reads credentials strictly from server-side environment variables.
 */
export async function sendContactEnquiryEmail(
  payload: ContactEmailPayload
): Promise<void> {
  const emailUser = process.env.EMAIL_USER?.trim();
  const emailPass = process.env.EMAIL_PASS?.trim();
  const emailTo = process.env.EMAIL_TO?.trim();

  if (!emailUser || !emailPass || !emailTo) {
    throw new MailConfigurationError(
      "Email service is not configured yet. Set EMAIL_USER, EMAIL_PASS, and EMAIL_TO on the server."
    );
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: emailUser,
      pass: emailPass,
    },
  });

  const safeName = stripHeaderLineBreaks(payload.fullName);
  const safeEmail = stripHeaderLineBreaks(payload.email);
  const safeSubject = stripHeaderLineBreaks(payload.subject);

  const plainText = [
    "New Contact Enquiry — Ember & Bean",
    "-----------------------------------",
    `From: ${safeName} <${safeEmail}>`,
    `Subject: ${safeSubject}`,
    "",
    "Message:",
    payload.message,
  ].join("\n");

  const htmlBody = `
    <div style="font-family: Arial, sans-serif; color: #291C14; max-width: 600px; line-height: 1.6;">
      <h2 style="color: #8B5E3C; margin-bottom: 12px;">New Website Enquiry</h2>
      <p style="margin: 4px 0;"><strong>Name:</strong> ${escapeHtml(safeName)}</p>
      <p style="margin: 4px 0;"><strong>Email:</strong> ${escapeHtml(safeEmail)}</p>
      <p style="margin: 4px 0;"><strong>Subject:</strong> ${escapeHtml(safeSubject)}</p>
      <hr style="border: none; border-top: 1px solid #E5DDD3; margin: 16px 0;" />
      <p style="white-space: pre-wrap;">${escapeHtml(payload.message)}</p>
    </div>
  `;

  await transporter.sendMail({
    from: `"Ember & Bean Contact" <${emailUser}>`,
    to: emailTo,
    replyTo: `${safeName} <${safeEmail}>`,
    subject: `[Ember & Bean Enquiry] ${safeSubject}`,
    text: plainText,
    html: htmlBody,
  });
}
