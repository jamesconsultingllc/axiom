/**
 * Write sample emails and the fill-in version to a folder, without sending anything.
 *
 * Usage: bun scripts/email-preview.ts <output folder>
 */
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { buildContactNotification } from "../src/lib/email/contact-notification";
import { EMAIL_ASSET_ORIGIN, LOGO_CONTENT_ID, renderEmail } from "../src/lib/email/template";

const output = process.argv[2];
if (!output) throw new Error("Usage: bun scripts/email-preview.ts <output folder>");
if (!existsSync(output)) mkdirSync(output, { recursive: true });

const save = (name: string, { html, text }: { html: string; text: string }) => {
  // A browser cannot open an attached image, so previews use the hosted copy.
  const hostedLogo = `${EMAIL_ASSET_ORIGIN}/email/axiom-logo.png`;
  writeFileSync(join(output, `${name}.html`), html.replace(`cid:${LOGO_CONTENT_ID}`, hostedLogo));
  writeFileSync(join(output, `${name}.txt`), text);
};

const inquiry = {
  name: "Jordan Lee",
  email: "jordan@example.com",
  phone: "(404) 555-0142",
  organization: "Example Properties",
  interest: "owner" as const,
  property: "West End, Atlanta",
  currentUse: "Vacant retail",
  message:
    "I would like to discuss a property opportunity in Metro Atlanta. The building is currently vacant, and I would welcome a conversation about what it could become.",
};

save("internal-inquiry", buildContactNotification(inquiry));
save("internal-inquiry-capital", buildContactNotification({ ...inquiry, interest: "capital" }));
save(
  "internal-inquiry-long",
  buildContactNotification({
    ...inquiry,
    name: "Alexandria-Josephine Featherstonehaugh-Montgomery Wolfeschlegelsteinhausenbergerdorff",
    email: `${"averyveryverylongaddress".repeat(2)}@${"subdomain-".repeat(5)}example.com`,
    organization: "Example Properties and Community Development Partnership of Metro Atlanta",
    message: `${inquiry.message}\n\n${"Pneumonoultramicroscopicsilicovolcanoconiosis".repeat(3)}\n\n${inquiry.message}`,
  }),
);
save(
  "internal-inquiry-no-phone",
  buildContactNotification({ ...inquiry, phone: "", organization: "" }),
);
save(
  "customer-full",
  renderEmail({
    audience: "customer",
    preheader: "A summary of our conversation and the next step.",
    label: "Following up",
    heading: "Thank you for the conversation.",
    photo: true,
    blocks: [
      {
        type: "text",
        text: "Hi Jordan,\n\nThank you for telling us about your property in Metro Atlanta. Here is what we understood.",
      },
      { type: "quote", title: "What you told us", text: "The building is currently vacant." },
      {
        type: "details",
        rows: [
          { label: "Property", value: "Metro Atlanta" },
          { label: "Your contact", value: "Daryl James" },
        ],
      },
      {
        type: "buttons",
        buttons: [{ label: "Reply to Daryl", href: "mailto:contact@axiomdevelop.com" }],
      },
      { type: "text", text: "Daryl James\nFounder & Principal" },
    ],
  }),
);
save(
  "customer-simple",
  renderEmail({
    audience: "customer",
    preheader: "We received your inquiry.",
    heading: "We received your inquiry.",
    blocks: [
      {
        type: "text",
        text: "Hi Jordan,\n\nThank you for contacting Axiom Development Partners. We appreciate your interest.\n\nDaryl James\nFounder & Principal",
      },
    ],
  }),
);

const link = (name: string) => `https://placeholder.invalid/${name}`;
const fillIn = renderEmail({
  audience: "customer",
  preheader: "[Inbox summary]",
  label: "[Short label]",
  heading: "[Headline]",
  photo: true,
  blocks: [
    { type: "text", text: "Hi [First name],\n\n[Opening paragraph]" },
    { type: "list", items: ["[First point]", "[Second point]"] },
    { type: "quote", title: "[Quote title]", text: "[Quote or key message]" },
    {
      type: "details",
      rows: [
        { label: "[Detail 1]", value: "[Value 1]" },
        { label: "[Detail 2]", value: "[Value 2]" },
      ],
    },
    { type: "buttons", buttons: [{ label: "[Button text]", href: link("button-link") }] },
    { type: "text", text: "[Closing line]\n\n[Your name]\n[Your title]" },
  ],
  footer: {
    note: "[Marketing emails only: why they are receiving this]",
    postalAddress: "[Marketing emails only: postal address]",
    unsubscribeUrl: link("unsubscribe-link"),
  },
});
const fill = (value: string) =>
  value
    .replaceAll(link("button-link"), "[Button link]")
    .replaceAll(link("unsubscribe-link"), "[Unsubscribe link]");
save("fill-in-template", { html: fill(fillIn.html), text: fill(fillIn.text) });
