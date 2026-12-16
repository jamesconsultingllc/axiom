import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const insert = vi.fn();
vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => ({
    inputValidator: (validate: (data: unknown) => unknown) => ({
      handler:
        (run: (context: { data: unknown }) => unknown) =>
        ({ data }: { data: unknown }) =>
          run({ data: validate(data) }),
    }),
  }),
}));
vi.mock("@tanstack/react-start/server", () => ({ getRequestHeader: () => "203.0.113.1" }));
vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: { from: () => ({ insert }) },
}));

import { submitContact } from "@/lib/contact-form.functions";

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
  insert.mockResolvedValue({ error: null });
  send.mockResolvedValue({ messageId: "1" });
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  delete worker.__env__;
});

describe("Submitting the contact form", () => {
  it("stores the inquiry with its phone number and notifies the owner", async () => {
    expect(await submitContact({ data })).toEqual({ ok: true });
    expect(insert).toHaveBeenCalledWith(
      expect.objectContaining({
        phone: "(404) 555-0142",
        organization: "Individual",
        interest: "property",
        message:
          "Area of interest: Property owner\nProperty or market: West End, Atlanta\nCurrent use: Vacant retail\n\nI would like to discuss a property opportunity.",
      }),
    );
    expect(send).toHaveBeenCalledWith(
      expect.objectContaining({
        to: "owner@example.com",
        from: { email: "website@example.com", name: "Axiom website" },
        replyTo: "jordan@example.com",
        subject: "New website inquiry from Jordan Lee",
        html: expect.stringContaining("<!doctype html>"),
        text: expect.stringContaining("Jordan Lee"),
      }),
    );
  });

  it("accepts an inquiry without a phone number", async () => {
    expect(await submitContact({ data: { ...data, phone: "" } })).toEqual({ ok: true });
    expect(insert.mock.calls[0]?.[0]).not.toHaveProperty("phone");
  });

  it("keeps a stored inquiry when the email fails, without logging visitor details", async () => {
    send.mockRejectedValue(Object.assign(new Error("to jordan@example.com"), { code: "E_X" }));
    expect(await submitContact({ data })).toEqual({ ok: true });
    expect(JSON.stringify(log.mock.calls)).toContain("E_X");
    expect(JSON.stringify(log.mock.calls)).not.toContain("jordan");
  });

  it("sends nothing until a sender, recipient and email binding are configured", async () => {
    vi.stubEnv("CONTACT_EMAIL_TO", "");
    expect(await submitContact({ data })).toEqual({ ok: true });
    vi.stubEnv("CONTACT_EMAIL_TO", "owner@example.com");
    delete worker.__env__;
    expect(await submitContact({ data })).toEqual({ ok: true });
    expect(send).not.toHaveBeenCalled();
  });

  it("does not notify when the inquiry was not verified or stored", async () => {
    insert.mockResolvedValue({ error: { message: "down" } });
    expect(await submitContact({ data })).toMatchObject({ ok: false });
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json({ success: false })),
    );
    expect(await submitContact({ data })).toMatchObject({ ok: false });
    expect(send).not.toHaveBeenCalled();
  });
});
