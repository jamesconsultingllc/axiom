import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => ({
    handler: (run: () => unknown) => run,
    inputValidator: (validate: (data: unknown) => unknown) => ({
      handler:
        (run: (context: { data: unknown }) => unknown) =>
        ({ data }: { data: unknown }) =>
          run({ data: validate(data) }),
    }),
  }),
}));
vi.mock("@tanstack/react-start/server", () => ({ getRequestHeader: () => "203.0.113.1" }));

import { getTurnstileSiteKey, submitContact } from "@/lib/contact-form.functions";

const data = {
  name: "Jordan Lee",
  email: "jordan@example.com",
  phone: "(404) 555-0142",
  organization: "Individual",
  interest: "owner" as const,
  property: "West End, Atlanta",
  currentUse: "Vacant retail",
  message: "I would like to discuss a property opportunity.",
  turnstileToken: "token",
};
const send = vi.fn();
const log = vi.spyOn(console, "error").mockImplementation(() => {});
const worker = globalThis as { __env__?: unknown };

beforeEach(() => {
  vi.stubEnv("TURNSTILE_SECRET", "test");
  vi.stubEnv("TURNSTILE_HOSTNAMES", "localhost");
  vi.stubEnv("CONTACT_EMAIL_FROM", "website@example.com");
  vi.stubEnv("CONTACT_EMAIL_TO", "owner@example.com");
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => Response.json({ success: true, action: "contact", hostname: "localhost" })),
  );
  worker.__env__ = { EMAIL: { send } };
  send.mockResolvedValue({ messageId: "1" });
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  delete worker.__env__;
});

describe("Submitting the contact form", () => {
  it("emails the whole inquiry to the owner", async () => {
    expect(await submitContact({ data })).toEqual({ ok: true });
    expect(send).toHaveBeenCalledWith(
      expect.objectContaining({
        to: ["owner@example.com"],
        from: { email: "website@example.com", name: "Axiom website" },
        replyTo: "jordan@example.com",
        subject: "New website inquiry from Jordan Lee",
        html: expect.stringContaining("<!doctype html>"),
        text: expect.stringContaining("Jordan Lee"),
      }),
    );
    for (const value of [
      data.phone,
      "Property owner",
      data.property,
      data.currentUse,
      data.message,
    ])
      expect(send.mock.calls[0]![0].text).toContain(value);
  });

  it("sends the logo inside the email", async () => {
    await submitContact({ data });
    const { html, attachments } = send.mock.calls[0]![0];
    expect(attachments).toEqual([
      expect.objectContaining({
        disposition: "inline",
        type: "image/png",
        filename: "axiom-logo.png",
      }),
    ]);
    expect(html).toContain(`src="cid:${attachments[0].contentId}"`);
    // Cloudflare attaches a string as it is, so Base64 text arrives as a broken image.
    const { content } = attachments[0];
    expect(ArrayBuffer.isView(content)).toBe(true);
    expect(Buffer.from(content).equals(readFileSync("public/email/axiom-logo.png"))).toBe(true);
  });

  it("sends one email to every inbox listed in the setting", async () => {
    vi.stubEnv("CONTACT_EMAIL_TO", "owner@example.com, partner@example.com,");
    expect(await submitContact({ data })).toEqual({ ok: true });
    expect(send).toHaveBeenCalledOnce();
    expect(send.mock.calls[0]![0].to).toEqual(["owner@example.com", "partner@example.com"]);
  });

  it("accepts an inquiry without a phone number", async () => {
    expect(await submitContact({ data: { ...data, phone: "" } })).toEqual({ ok: true });
  });

  it("tells the visitor when the email fails, without logging their details", async () => {
    send.mockRejectedValue(Object.assign(new Error("to jordan@example.com"), { code: "E_X" }));
    expect(await submitContact({ data })).toMatchObject({
      ok: false,
      error: expect.stringContaining("email link"),
    });
    expect(JSON.stringify(log.mock.calls)).toContain("E_X");
    expect(JSON.stringify(log.mock.calls)).not.toContain("jordan");
  });

  it("never confirms an inquiry while email sending is not configured", async () => {
    for (const none of ["", " , "]) {
      vi.stubEnv("CONTACT_EMAIL_TO", none);
      expect(await submitContact({ data })).toMatchObject({ ok: false });
    }
    vi.stubEnv("CONTACT_EMAIL_TO", "owner@example.com");
    delete worker.__env__;
    expect(await submitContact({ data })).toMatchObject({ ok: false });
    expect(send).not.toHaveBeenCalled();
  });

  it("reads the public site key from the Worker settings", async () => {
    vi.stubEnv("TURNSTILE_SITE_KEY", "site-key");
    expect(await getTurnstileSiteKey()).toBe("site-key");
    vi.stubEnv("TURNSTILE_SITE_KEY", undefined);
    expect(await getTurnstileSiteKey()).toBe("");
  });

  it.each([
    ["branch.axiom.example.com", true],
    ["axiom.example.com", false],
    ["axiom.example.com.evil.test", false],
    ["notaxiom.example.com", false],
  ])("with a preview wildcard, a check solved on %s is accepted: %s", async (hostname, ok) => {
    vi.stubEnv("TURNSTILE_HOSTNAMES", "*.axiom.example.com");
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json({ success: true, action: "contact", hostname })),
    );
    expect(await submitContact({ data })).toMatchObject({ ok });
  });

  it("does not email an inquiry that was not verified", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json({ success: false })),
    );
    expect(await submitContact({ data })).toMatchObject({ ok: false });
    expect(send).not.toHaveBeenCalled();
  });
});
