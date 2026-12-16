import type { ContactFormValues } from "@/lib/contact-form";
import logo from "../../../public/email/axiom-logo.png?inline";
import { buildContactNotification } from "./contact-notification";
import { LOGO_CONTENT_ID } from "./template";

/** The part of Cloudflare Email Service's Worker binding used here. */
type EmailBinding = {
  send(message: {
    to: string[];
    from: { email: string; name: string };
    replyTo: string;
    subject: string;
    html: string;
    text: string;
    attachments: {
      content: Uint8Array;
      filename: string;
      type: string;
      disposition: "inline";
      contentId: string;
    }[];
  }): Promise<unknown>;
};

/**
 * Email an inquiry to the owner. The site keeps no copy, so the email is the only record.
 *
 * Sends only when the Worker has a `send_email` binding named EMAIL plus the variables
 * CONTACT_EMAIL_FROM (an address on a domain set up in Cloudflare Email Service) and
 * CONTACT_EMAIL_TO (one or more inboxes, separated by commas). It logs no visitor details.
 *
 * @param inquiry - The validated form values
 * @returns Whether the email was accepted for sending
 */
export async function notifyOwner(inquiry: ContactFormValues): Promise<boolean> {
  // Nitro's Cloudflare preset puts the Worker's bindings here.
  const binding = (globalThis as { __env__?: { EMAIL?: EmailBinding } }).__env__?.EMAIL;
  const from = process.env["CONTACT_EMAIL_FROM"];
  const to = (process.env["CONTACT_EMAIL_TO"] ?? "")
    .split(",")
    .map((address) => address.trim())
    .filter(Boolean);
  if (!binding || !from || to.length === 0) {
    console.error("Contact inquiry not sent: email sending is not configured.");
    return false;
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
      attachments: [
        {
          // The import is a data URL. Send the image bytes: the binding attaches a string as it
          // is, so Base64 text would arrive as a broken image.
          content: Uint8Array.from(atob(logo.slice(logo.indexOf(",") + 1)), (c) => c.charCodeAt(0)),
          filename: "axiom-logo.png",
          type: "image/png",
          disposition: "inline",
          contentId: LOGO_CONTENT_ID,
        },
      ],
    });
    return true;
  } catch (error) {
    const code = (error as { code?: unknown } | null)?.code;
    console.error("Contact inquiry could not be sent.", { code: String(code ?? "unknown") });
    return false;
  }
}
