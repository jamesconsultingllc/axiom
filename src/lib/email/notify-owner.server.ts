import type { ContactFormValues } from "@/lib/contact-form";
import { buildContactNotification } from "./contact-notification";

/** The part of Cloudflare Email Service's Worker binding used here. */
type EmailBinding = {
  send(message: {
    to: string;
    from: { email: string; name: string };
    replyTo: string;
    subject: string;
    html: string;
    text: string;
  }): Promise<unknown>;
};

/**
 * Email the owner about a stored inquiry.
 *
 * Sends only when the Worker has a `send_email` binding named EMAIL plus the variables
 * CONTACT_EMAIL_FROM (an address on a domain set up in Cloudflare Email Service) and
 * CONTACT_EMAIL_TO. It never throws, because the inquiry is already stored, and it logs no
 * visitor details.
 */
export async function notifyOwner(inquiry: ContactFormValues): Promise<void> {
  // Nitro's Cloudflare preset puts the Worker's bindings here.
  const binding = (globalThis as { __env__?: { EMAIL?: EmailBinding } }).__env__?.EMAIL;
  const from = process.env["CONTACT_EMAIL_FROM"];
  const to = process.env["CONTACT_EMAIL_TO"];
  if (!binding || !from || !to) {
    console.warn("Contact notification not sent: email sending is not configured.");
    return;
  }

  try {
    const { subject, replyTo, html, text } = buildContactNotification(inquiry);
    await binding.send({
      to,
      from: { email: from, name: "Axiom website" },
      replyTo,
      subject,
      html,
      text,
    });
  } catch (error) {
    const code = (error as { code?: unknown } | null)?.code;
    console.error("Contact notification could not be sent.", { code: String(code ?? "unknown") });
  }
}
