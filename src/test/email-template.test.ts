import { describe, expect, it } from "vitest";
import { renderEmail, type EmailContent } from "@/lib/email/template";

const base: EmailContent = {
  audience: "customer",
  preheader: "A short summary",
  heading: "Thank you for meeting with us.",
  blocks: [{ type: "text", text: "Hello Jordan,\n\nFirst line\nsecond line" }],
};
const parse = (html: string) => new DOMParser().parseFromString(html, "text/html");

describe("Axiom email template", () => {
  it("renders live text in tables with inline styles and a 600px limit", () => {
    const { html } = renderEmail(base);
    const doc = parse(html);
    expect(doc.querySelector("h1")?.textContent).toBe(base.heading);
    expect(html).toContain("max-width:600px");
    expect(doc.querySelectorAll("table:not([role=presentation])")).toHaveLength(0);
    expect(html).not.toMatch(/<svg|<script|\.svg/i);
  });

  it("leaves out sections that were not asked for", () => {
    const { html, text } = renderEmail(base);
    expect(html).not.toContain("data-section");
    expect(parse(html).querySelectorAll("img")).toHaveLength(1);
    expect(text).toBe(
      "Thank you for meeting with us.\n\nHello Jordan,\n\nFirst line\nsecond line\n\n--\nAxiom Development Partners, LLC\nAtlanta, Georgia\ncontact@axiomdevelop.com\n",
    );
  });

  it("renders every optional section in both versions", () => {
    const { html, text } = renderEmail({
      ...base,
      label: "Next steps",
      photo: true,
      blocks: [
        {
          type: "text",
          text: ["See ", { text: "our site", href: "https://example.com/a?b=1&c=2" }],
        },
        { type: "list", items: ["One", "Two"] },
        { type: "details", rows: [{ label: "Where", value: "Atlanta" }] },
        { type: "quote", title: "You said", text: "Hello" },
        {
          type: "buttons",
          buttons: [
            { label: "View proposal", href: "https://example.com/p" },
            { label: "Call", href: "tel:+14045550142" },
          ],
        },
      ],
      footer: {
        note: "You are on our list.",
        postalAddress: "1 Example St",
        unsubscribeUrl: "https://example.com/u",
      },
    });
    const doc = parse(html);
    expect(doc.querySelectorAll("li")).toHaveLength(2);
    expect(doc.querySelector('a[href="https://example.com/a?b=1&c=2"]')?.textContent).toBe(
      "our site",
    );
    expect(doc.querySelector('a[href="https://example.com/u"]')?.textContent).toBe("Unsubscribe");
    expect(doc.body.textContent).toContain("Architectural concept");
    for (const part of [
      "NEXT STEPS",
      "our site (https://example.com/a?b=1&c=2)",
      "- One\n- Two",
      "Where: Atlanta",
      "You said:\n> Hello",
      "View proposal: https://example.com/p",
      "Call: +14045550142",
      "1 Example St",
      "Unsubscribe: https://example.com/u",
    ]) {
      expect(text).toContain(part);
    }
  });

  it("makes sense with images blocked", () => {
    for (const image of parse(renderEmail({ ...base, photo: true }).html).querySelectorAll("img")) {
      expect(image.getAttribute("alt")).toBeTruthy();
      expect(image.getAttribute("src")).toMatch(/^https:\/\/.+\.(png|jpg)$/);
      expect(Number(image.getAttribute("width"))).toBeGreaterThan(0);
    }
  });

  it("escapes every text field", () => {
    const bad = `<img src=x onerror=alert(1)>"'&`;
    const { html } = renderEmail({
      audience: "internal",
      preheader: bad,
      label: bad,
      heading: bad,
      blocks: [
        { type: "text", text: bad },
        { type: "list", items: [bad] },
        { type: "details", rows: [{ label: bad, value: bad, href: "mailto:a%22b@example.com" }] },
        { type: "quote", title: bad, text: bad },
        { type: "buttons", buttons: [{ label: bad, href: "https://example.com" }] },
      ],
      footer: { note: bad, postalAddress: bad },
    });
    expect(parse(html).querySelectorAll("img")).toHaveLength(1);
    expect(html).not.toContain("<img src=x");
  });

  it.each(["javascript:alert(1)", "data:text/html,x", "/relative", " https://example.com"])(
    "refuses the link %s",
    (href) =>
      expect(() =>
        renderEmail({ ...base, blocks: [{ type: "buttons", buttons: [{ label: "Go", href }] }] }),
      ).toThrow(/link/i),
  );
});
