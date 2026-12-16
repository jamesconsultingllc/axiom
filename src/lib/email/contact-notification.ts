import type { ContactFormValues } from "@/lib/contact-form";
import { phoneHref } from "@/lib/phone";
import { renderEmail } from "./template";

const interests: Record<ContactFormValues["interest"], { label: string; action: string }> = {
  property: { label: "A property opportunity", action: "wants to talk about a property." },
  partnership: {
    label: "A development partnership",
    action: "wants to talk about a development partnership.",
  },
  capital: {
    label: "A capital partnership",
    action: "wants to talk about a capital partnership.",
  },
  general: { label: "A general inquiry", action: "sent a general inquiry." },
};

// Some mail apps, Outlook on Windows among them, drop or cut a longer mailto link.
const MAX_MAILTO_LENGTH = 1900;

/** Replace half characters, which encodeURIComponent rejects. */
const wellFormed = (value: string) =>
  value.replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g, "?");

/** Put a typed value on one line and drop control and text-direction characters. */
const singleLine = (value: string) =>
  wellFormed(value)
    .replace(/\s+/g, " ")
    .replace(/[\p{Cc}\u200E\u200F\u202A-\u202E\u2066-\u2069]/gu, "")
    .trim();

function replyHref(name: string, email: string, message: string): string {
  const link = (quote: string) => {
    const body = `Hi ${name},\n\nThank you for contacting Axiom Development Partners.\n\n\n\nYou wrote:\n${quote.replace(/^/gm, "> ")}`;
    return `mailto:${encodeURIComponent(email).replace("%40", "@")}?subject=${encodeURIComponent("Re: Your inquiry to Axiom Development Partners")}&body=${encodeURIComponent(body.replace(/\n/g, "\r\n"))}`;
  };
  if (link(message).length <= MAX_MAILTO_LENGTH) return link(message);

  const characters = Array.from(message);
  const shortened = (length: number) => link(`${characters.slice(0, length).join("")} […]`);
  let fits = 0;
  let tooLong = characters.length;
  while (tooLong - fits > 1) {
    const middle = Math.floor((fits + tooLong) / 2);
    if (shortened(middle).length <= MAX_MAILTO_LENGTH) fits = middle;
    else tooLong = middle;
  }
  return shortened(fits);
}

/**
 * Build the email that tells the owner about a contact form inquiry.
 *
 * @param inquiry - The validated form values, exactly as the visitor typed them
 * @returns The subject, both versions of the body and the visitor's address for Reply-To
 */
export function buildContactNotification(inquiry: ContactFormValues) {
  const name = singleLine(inquiry.name);
  const email = singleLine(inquiry.email);
  const phone = singleLine(inquiry.phone);
  const organization = singleLine(inquiry.organization);
  const message = wellFormed(inquiry.message).replace(/\r\n?/g, "\n").trim();
  const interest = interests[inquiry.interest];
  const reply = replyHref(name, email, message);
  const call = phoneHref(phone);

  return {
    subject: `New website inquiry from ${name}`,
    replyTo: email,
    ...renderEmail({
      audience: "internal",
      preheader: `${interest.label}: ${singleLine(message).slice(0, 120)}`,
      label: "New website inquiry",
      heading: `${name} ${interest.action}`,
      blocks: [
        {
          type: "details",
          rows: [
            { label: "Email", value: email, href: reply },
            ...(phone ? [{ label: "Phone", value: phone, ...(call ? { href: call } : {}) }] : []),
            ...(organization ? [{ label: "Organization", value: organization }] : []),
            { label: "Interested in", value: interest.label },
          ],
        },
        { type: "quote", title: "Their message", text: message },
        {
          type: "buttons",
          buttons: [
            { label: "Reply by email", href: reply },
            ...(call ? [{ label: "Call", href: call }] : []),
          ],
        },
      ],
      footer: { note: "Sent from the contact form on the Axiom website." },
    }),
  };
}
