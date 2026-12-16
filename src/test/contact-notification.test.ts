import { describe, expect, it } from "vitest";
import { buildContactNotification } from "@/lib/email/contact-notification";

const inquiry = {
  name: "Jordan Lee",
  email: "jordan@example.com",
  phone: "(404) 555-0142",
  organization: "Example Properties",
  interest: "owner" as const,
  property: "West End, Atlanta",
  currentUse: "Vacant retail",
  message: "I would like to discuss a property.\nIt is vacant.",
};
const doc = (html: string) => new DOMParser().parseFromString(html, "text/html");
const link = (html: string, label: string) =>
  [...doc(html).querySelectorAll("a")].find((a) => a.textContent?.trim() === label);
const replyBody = (html: string) =>
  new URL(link(html, "Reply by email")!.href).searchParams.get("body") ?? "";

describe("Website inquiry notification", () => {
  it("shows who wrote, how to reach them and what they said", () => {
    const { html, text, subject, replyTo } = buildContactNotification(inquiry);
    expect(subject).toBe("New website inquiry from Jordan Lee");
    expect(replyTo).toBe("jordan@example.com");
    expect(text).toContain("Reply by email: jordan@example.com\nCall: +14045550142");
    for (const value of [
      "Jordan Lee wants to talk about a property they own.",
      "jordan@example.com",
      "(404) 555-0142",
      "Example Properties",
      "Property owner",
      "West End, Atlanta",
      "Vacant retail",
      "It is vacant.",
    ]) {
      expect(doc(html).body.textContent).toContain(value);
      expect(text).toContain(value);
    }
  });

  it("identifies a potential capital partnership inquiry", () => {
    const { subject, html, text } = buildContactNotification({ ...inquiry, interest: "capital" });
    expect(subject).toBe("Potential Capital Partnership Inquiry from Jordan Lee");
    expect(doc(html).body.textContent).toContain("Potential Capital Partnership Inquiry");
    expect(text).toContain("POTENTIAL CAPITAL PARTNERSHIP INQUIRY");
    expect(text).toContain("Area of interest: Potential Capital Partner");
  });

  it("shows the logo sent inside the email and no building photo", () => {
    const body = doc(buildContactNotification(inquiry).html).body;
    expect([...body.querySelectorAll("img")].map((image) => image.getAttribute("src"))).toEqual([
      "cid:axiom-logo",
    ]);
    expect(body.textContent).not.toContain("Architectural concept");
  });

  it("opens a reply that greets the visitor and quotes their message", () => {
    const { html } = buildContactNotification(inquiry);
    const url = new URL(link(html, "Reply by email")!.href);
    expect(url.protocol + decodeURIComponent(url.pathname)).toBe("mailto:jordan@example.com");
    expect(url.searchParams.get("subject")).toBe("Re: Your inquiry to Axiom Development Partners");
    expect(replyBody(html)).toMatch(/^Hi Jordan Lee,\r\n/);
    expect(replyBody(html)).toContain("> I would like to discuss a property.\r\n> It is vacant.");
  });

  it("offers Call only for a number that can be dialed", () => {
    expect(link(buildContactNotification(inquiry).html, "Call")?.href).toBe("tel:+14045550142");
    const invalid = buildContactNotification({ ...inquiry, phone: "ask for me" });
    expect(link(invalid.html, "Call")).toBeUndefined();
    expect(invalid.html).toContain("ask for me");
    const missing = buildContactNotification({ ...inquiry, phone: "", organization: "" });
    expect(link(missing.html, "Call")).toBeUndefined();
    expect(missing.text).not.toMatch(/Phone|Organization|Call/);
  });

  it.each([
    ["broker", "Jordan Lee wants to talk about a property as a broker."],
    ["community", "Jordan Lee wants to talk about a public or community partnership."],
    ["capital", "Jordan Lee wants to talk about a capital partnership."],
    ["other", "Jordan Lee sent a general inquiry."],
  ] as const)("words a %s inquiry", (interest, heading) =>
    expect(buildContactNotification({ ...inquiry, interest }).text).toContain(heading),
  );

  it("keeps visitor text as text and the subject on one line", () => {
    const { html, subject } = buildContactNotification({
      ...inquiry,
      name: "Eve\r\nBcc: all@example.com\u202E\u0000",
      email: "a&body=x?cc=b@example.com",
      organization: "<script>alert(1)</script>",
      message: `<img src=x onerror="alert(1)"> "quoted" & more text`,
    });
    expect(subject).toBe("New website inquiry from Eve Bcc: all@example.com");
    expect(doc(html).querySelector("script, img[src=x]")).toBeNull();
    const url = new URL(link(html, "Reply by email")!.href);
    expect([...url.searchParams.keys()]).toEqual(["subject", "body"]);
    expect(decodeURIComponent(url.pathname)).toBe("a&body=x?cc=b@example.com");
  });

  it("survives broken characters and keeps the reply link short enough for mail apps", () => {
    for (const message of ["😀".repeat(1000), "\uD800 ".repeat(1000), "\n".repeat(1990) + "end"]) {
      const { html } = buildContactNotification({ ...inquiry, name: "é".repeat(100), message });
      expect(link(html, "Reply by email")!.getAttribute("href")!.length).toBeLessThanOrEqual(1900);
      expect(replyBody(html)).not.toContain("\uFFFD\uFFFD");
    }
    const long = buildContactNotification({ ...inquiry, message: "word ".repeat(400) });
    expect(replyBody(long.html)).toMatch(/\[…\]$/);
    expect(long.text.match(/word/g)).toHaveLength(400);
  });
});
