import { contactEmail } from "@/lib/contact";

/** Public site that serves /email/*. Sent emails keep using this address, so it must stay live. */
export const EMAIL_ASSET_ORIGIN = "https://axiom.jamesconsulting.biz";

/** The logo's Content-ID, for an email that carries the logo as an inline attachment. */
export const LOGO_CONTENT_ID = "axiom-logo";

/** Text, or a mix of text and links. Links must start with https:, mailto: or tel:. */
export type RichText = string | (string | { text: string; href: string })[];

export type EmailBlock =
  /** Paragraphs. A blank line starts a new paragraph and a single line break is kept. */
  | { type: "text"; text: RichText }
  | { type: "list"; items: RichText[] }
  | { type: "details"; rows: { label: string; value: string; href?: string }[] }
  | { type: "quote"; title?: string; text: string }
  /** The first button is gold and the rest are outlined. */
  | { type: "buttons"; buttons: { label: string; href: string }[] };

export type EmailContent = {
  /** "customer" is the full Friendly design; "internal" is the compact version for the team. */
  audience: "customer" | "internal";
  /** Use the attached logo (LOGO_CONTENT_ID), which shows even when linked images are blocked. */
  attachedLogo?: boolean;
  /** The summary that inboxes show beside the subject. */
  preheader: string;
  label?: string;
  heading: string;
  /** Shown in this order. Leave out anything the email does not need. */
  blocks: EmailBlock[];
  /** Adds the site's architectural concept image below the card. */
  photo?: boolean;
  footer?: { note?: string; postalAddress?: string; unsubscribeUrl?: string };
};

const color = {
  page: "#f3f1ee",
  card: "#fcfbfa",
  ink: "#14212c",
  navy: "#0f1e2c",
  muted: "#60676e",
  gold: "#c4a26d",
  // The site's gold is too light to read as small text, so labels use a darker shade of it.
  goldText: "#7a5c2e",
  border: "#d8d4cc",
};
const serif = "'Cormorant Garamond',Georgia,'Times New Roman',serif";
const sans = "Manrope,Arial,Helvetica,sans-serif";
const wrap = "overflow-wrap:anywhere;word-wrap:break-word;word-break:break-word;";
const company = "Axiom Development Partners";

/** Escape text for use in HTML content and quoted attributes. */
export function escapeHtml(value: string): string {
  const entities: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  };
  return value.replace(/[&<>"']/g, (character) => entities[character] ?? character);
}

function safeHref(href: string): string {
  if (!/^(https:\/\/|mailto:|tel:)\S+$/.test(href)) {
    throw new Error("An email link must start with https://, mailto: or tel:");
  }
  return escapeHtml(href);
}

const lines = (value: string) => escapeHtml(value).replace(/\r\n?|\n/g, "<br>");

function richHtml(value: RichText): string {
  return [value]
    .flat()
    .map((part) =>
      typeof part === "string"
        ? lines(part)
        : `<a href="${safeHref(part.href)}" style="color:${color.ink};text-decoration:underline;">${escapeHtml(part.text)}</a>`,
    )
    .join("");
}

/** The plain-text form of a link: an address or number alone, without the prefilled parts. */
function textHref(href: string): string {
  if (href.startsWith("mailto:")) return decodeURIComponent(href.slice(7).split("?")[0] ?? "");
  return href.replace(/^tel:/, "");
}

function richText(value: RichText): string {
  return [value]
    .flat()
    .map((part) => (typeof part === "string" ? part : `${part.text} (${textHref(part.href)})`))
    .join("");
}

const table = (rows: string, style = "", attributes = "") =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"${attributes} style="${style}">${rows}</table>`;

const row = (content: string, style = "", attributes = "") =>
  `<tr><td${attributes} style="${style}">${content}</td></tr>`;

type Block<T extends EmailBlock["type"]> = Extract<EmailBlock, { type: T }>;
type Audience = EmailContent["audience"];

function detailValue({ value, href }: Block<"details">["rows"][number]): string {
  const style = `color:${color.ink};font-weight:600;`;
  return href
    ? `<a href="${safeHref(href)}" style="${style}text-decoration:underline;">${escapeHtml(value)}</a>`
    : `<span style="${style}">${escapeHtml(value)}</span>`;
}

function detailsHtml({ rows }: Block<"details">, audience: Audience): string {
  if (audience === "internal") {
    return table(
      rows
        .map(
          (item) =>
            `<tr><td width="92" valign="top" style="width:92px;padding:11px 8px 11px 0;border-top:1px solid ${color.border};font:400 13px/21px ${sans};color:${color.muted};">${escapeHtml(item.label)}</td><td valign="top" style="padding:11px 0;border-top:1px solid ${color.border};font:400 15px/21px ${sans};${wrap}">${detailValue(item)}</td></tr>`,
        )
        .join(""),
      "table-layout:fixed;",
    );
  }
  // Inline-block cards sit side by side when there is room and stack on a phone, even in apps
  // that ignore media queries. Outlook on Windows needs the conditional table instead.
  const cards = rows.map(
    (item, index) =>
      `${index % 2 === 0 ? (index ? "<!--[if mso]></tr><tr><![endif]-->" : "") : ""}<!--[if mso]><td width="272" valign="top"><![endif]--><div class="card" style="display:inline-block;width:100%;max-width:272px;vertical-align:top;font-size:15px;">${table(row(`${table(row(`<span style="font:600 11px/16px ${sans};letter-spacing:1px;text-transform:uppercase;color:${color.muted};">${escapeHtml(item.label)}</span><br>${detailValue(item)}`, `padding:12px 14px;border:1px solid ${color.border};border-radius:8px;font:400 15px/22px ${sans};${wrap}`), "table-layout:fixed;border-collapse:separate;")}`, "padding:5px;"), "table-layout:fixed;")}</div><!--[if mso]></td><![endif]-->`,
  );
  return `<div style="font-size:0;text-align:center;"><!--[if mso]><table role="presentation" width="544" align="center"><tr><![endif]-->${cards.join("")}<!--[if mso]></tr></table><![endif]--></div>`;
}

function quoteHtml({ title, text }: Block<"quote">, audience: Audience): string {
  const customer = audience === "customer";
  const heading = title
    ? `<div style="padding-bottom:8px;font:600 13px/18px ${sans};color:${color.muted};">${escapeHtml(title)}</div>`
    : "";
  const font = customer ? `500 21px/30px ${serif}` : `400 16px/25px ${sans}`;
  return table(
    row(
      `${heading}<div style="font:${font};color:${color.ink};">“${lines(text)}”</div>`,
      `padding:${customer ? "24px 22px" : "18px 18px"};border-radius:10px;background-color:${color.page};text-align:${customer ? "center" : "left"};${wrap}`,
      ` bgcolor="${color.page}"`,
    ),
    "table-layout:fixed;border-collapse:separate;",
  );
}

function buttonsHtml({ buttons }: Block<"buttons">): string {
  return table(
    buttons
      .map(({ label, href }, index) => {
        const background = index ? color.card : color.gold;
        const border = index ? color.navy : color.gold;
        return `${index ? row("&nbsp;", "height:10px;font-size:0;line-height:10px;") : ""}${row(
          `<a href="${safeHref(href)}" style="display:block;padding:13px 16px;font:700 15px/22px ${sans};color:${color.navy};text-decoration:none;">${escapeHtml(label)}</a>`,
          `border:1px solid ${border};border-radius:10px;background-color:${background};text-align:center;`,
          ` align="center" bgcolor="${background}"`,
        )}`;
      })
      .join(""),
    "border-collapse:separate;",
  );
}

function blockHtml(block: EmailBlock, audience: Audience): string {
  const body = `font:400 16px/26px ${sans};color:${color.ink};${wrap}`;
  switch (block.type) {
    case "text": {
      const paragraphs =
        typeof block.text === "string" ? block.text.split(/\n\s*\n/) : [block.text];
      return paragraphs
        .map(
          (text, index) =>
            `<p style="margin:${index ? "16px" : "0"} 0 0;${body}">${richHtml(text)}</p>`,
        )
        .join("");
    }
    case "list":
      return `<ul style="margin:0;padding:0 0 0 22px;${body}">${block.items.map((item) => `<li style="margin:0 0 6px;">${richHtml(item)}</li>`).join("")}</ul>`;
    case "details":
      return detailsHtml(block, audience);
    case "quote":
      return quoteHtml(block, audience);
    case "buttons":
      return buttonsHtml(block);
  }
}

function blockText(block: EmailBlock): string {
  switch (block.type) {
    case "text":
      return richText(block.text);
    case "list":
      return block.items.map((item) => `- ${richText(item)}`).join("\n");
    case "details":
      return block.rows.map(({ label, value }) => `${label}: ${value}`).join("\n");
    case "quote":
      return `${block.title ? `${block.title}:\n` : ""}${block.text
        .split(/\r\n?|\n/)
        .map((line) => `> ${line}`)
        .join("\n")}`;
    case "buttons":
      return block.buttons.map(({ label, href }) => `${label}: ${textHref(href)}`).join("\n");
  }
}

/**
 * Render one Axiom email as HTML and plain text.
 *
 * Every text field is escaped, so it is safe to pass on what a visitor typed.
 *
 * @param content - The words and the optional sections to show
 * @returns Both versions, to be sent together
 * @throws {Error} When a link does not start with https://, mailto: or tel:
 */
export function renderEmail(content: EmailContent): { html: string; text: string } {
  const { audience, attachedLogo, preheader, label, heading, blocks, photo, footer = {} } = content;
  const customer = audience === "customer";
  const logoWidth = customer ? 200 : 132;
  const logoHeight = Math.round((logoWidth * 848) / 1162);
  const gap = customer ? 28 : 22;

  const logoSrc = attachedLogo
    ? `cid:${LOGO_CONTENT_ID}`
    : `${EMAIL_ASSET_ORIGIN}/email/axiom-logo.png`;
  const logo = `<img src="${logoSrc}" width="${logoWidth}" height="${logoHeight}" alt="${company}" style="display:block;margin:0 auto;border:0;width:${logoWidth}px;max-width:100%;height:auto;font:600 22px/30px ${serif};color:${color.navy};">`;
  const labelHtml = label
    ? `<div style="padding-bottom:10px;font:700 12px/18px ${sans};letter-spacing:1.5px;text-transform:uppercase;color:${color.goldText};">${escapeHtml(label)}</div>`
    : "";
  const headingHtml = `<h1 class="heading" style="margin:0;font:600 ${customer ? "34px/40px" : "28px/34px"} ${serif};color:${color.navy};">${escapeHtml(heading)}</h1>`;
  const card = table(
    row(`${labelHtml}${headingHtml}`, `text-align:${customer ? "center" : "left"};${wrap}`) +
      blocks.map((block) => row(blockHtml(block, audience), `padding-top:${gap}px;`)).join(""),
    "table-layout:fixed;",
  );
  const photoHtml = photo
    ? row(
        `<img src="${EMAIL_ASSET_ORIGIN}/email/architectural-concept.jpg" width="600" height="257" alt="Brick building with large windows, an architectural concept" style="display:block;border:0;width:100%;max-width:600px;height:auto;border-radius:14px;font:400 14px/20px ${sans};color:${color.muted};"><div style="padding-top:8px;font:400 12px/18px ${sans};color:${color.muted};">Architectural concept</div>`,
        "padding:24px 0 0;text-align:center;",
      )
    : "";
  const footerStyle = `color:${color.muted};text-decoration:underline;`;
  const footerHtml = [
    `${company}, LLC · Atlanta, Georgia`,
    footer.postalAddress && lines(footer.postalAddress),
    footer.note && lines(footer.note),
    customer && `<a href="mailto:${contactEmail}" style="${footerStyle}">${contactEmail}</a>`,
    footer.unsubscribeUrl &&
      `<a href="${safeHref(footer.unsubscribeUrl)}" style="${footerStyle}">Unsubscribe</a>`,
  ]
    .filter(Boolean)
    .join("<br>");

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<meta name="format-detection" content="telephone=no,date=no,address=no,email=no">
<title>${escapeHtml(heading)}</title>
<!--[if mso]><style>h1{font-family:Georgia,serif!important}td,p,a,li,span,div{font-family:Arial,sans-serif!important}</style><![endif]-->
<!--[if !mso]><!--><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&amp;family=Manrope:wght@400;600;700&amp;display=swap"><!--<![endif]-->
<style>@media(max-width:480px){.pad{padding:26px 18px!important}.heading{font-size:28px!important;line-height:34px!important}.card{max-width:100%!important}}</style>
</head>
<body style="margin:0;padding:0;background-color:${color.page};-webkit-text-size-adjust:100%;">
<div style="display:none;max-height:0;overflow:hidden;font-size:1px;line-height:1px;color:${color.page};">${escapeHtml(preheader)}${"&#8199;&#847; ".repeat(60)}</div>
${table(
  row(
    `<!--[if mso]><table role="presentation" width="600" align="center"><tr><td><![endif]-->
${table(
  row(logo, `padding:0 0 ${customer ? 28 : 20}px;text-align:center;`, ' align="center"') +
    row(
      card,
      `padding:${customer ? "36px 28px" : "30px 28px"};border-radius:16px;background-color:${color.card};`,
      ` class="pad" bgcolor="${color.card}"`,
    ) +
    photoHtml +
    row(
      footerHtml,
      `padding:26px 16px 0;text-align:center;font:400 12px/20px ${sans};color:${color.muted};${wrap}`,
    ),
  "max-width:600px;margin:0 auto;table-layout:fixed;border-collapse:separate;",
  ' align="center"',
)}
<!--[if mso]></td></tr></table><![endif]-->`,
    `padding:${customer ? 32 : 24}px 12px;`,
    ' align="center"',
  ),
  `background-color:${color.page};`,
  ` bgcolor="${color.page}"`,
)}
</body>
</html>
`;

  const text = `${[
    label?.toUpperCase(),
    heading,
    ...blocks.map(blockText),
    [
      "--",
      `${company}, LLC`,
      "Atlanta, Georgia",
      footer.postalAddress,
      footer.note,
      customer && contactEmail,
      footer.unsubscribeUrl && `Unsubscribe: ${footer.unsubscribeUrl}`,
    ]
      .filter(Boolean)
      .join("\n"),
  ]
    .filter(Boolean)
    .join("\n\n")}\n`;

  return { html, text };
}
