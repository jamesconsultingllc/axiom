import { interests, type ContactFormValues, type Interest } from "@/lib/contact-form";
import { phoneHref } from "@/lib/phone";
import { renderEmail } from "./template";

const openings: Record<Interest, string> = {
  owner: "wants to talk about a property they own.",
  broker: "wants to talk about a property as a broker.",
  capital: "wants to talk about a capital partnership.",
  community: "wants to talk about a public or community partnership.",
  other: "sent a general inquiry.",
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
 * @returns The subject, both versions of the body (the HTML needs the logo attached) and the visitor's address for Reply-To
 */
export function buildContactNotification(inquiry: ContactFormValues) {
  const name = singleLine(inquiry.name);
  const email = singleLine(inquiry.email);
  const phone = singleLine(inquiry.phone);
  const organization = singleLine(inquiry.organization);
  const message = wellFormed(inquiry.message).replace(/\r\n?/g, "\n").trim();
  const property = singleLine(inquiry.property);
  const currentUse = singleLine(inquiry.currentUse);
  const interest = interests[inquiry.interest].label;
  const reply = replyHref(name, email, message);
  const call = phoneHref(phone);
  const title =
    inquiry.interest === "capital"
      ? "Potential Capital Partnership Inquiry"
      : "New website inquiry";

  return {
    subject: `${title} from ${name}`,
    replyTo: email,
    ...renderEmail({
      audience: "internal",
      attachedLogo: true,
      preheader: `${interest}: ${singleLine(message).slice(0, 120)}`,
      label: title,
      heading: `${name} ${openings[inquiry.interest]}`,
      blocks: [
        {
          type: "details",
          rows: [
            { label: "Email", value: email, href: reply },
            ...(phone ? [{ label: "Phone", value: phone, ...(call ? { href: call } : {}) }] : []),
            ...(organization ? [{ label: "Organization", value: organization }] : []),
            { label: "Area of interest", value: interest },
            ...(property ? [{ label: "Property or market", value: property }] : []),
            ...(currentUse ? [{ label: "Current use", value: currentUse }] : []),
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
