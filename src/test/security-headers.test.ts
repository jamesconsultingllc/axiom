import { describe, expect, it } from "vitest";
import { contentSecurityPolicy, withSecurityHeaders } from "@/lib/security-headers";

const page = () => new Response("<p>Hi</p>", { status: 201, headers: { "x-kept": "yes" } });
const get = (url: string) => new Request(url);
const directive = (policy: string | null, name: string) =>
  policy
    ?.split("; ")
    .find((part) => part.startsWith(`${name} `))
    ?.slice(name.length + 1);

describe("Security headers", () => {
  it("protects every response without changing it", async () => {
    const response = withSecurityHeaders(page(), get("https://axiom.test/"));
    expect(response.status).toBe(201);
    expect(await response.text()).toBe("<p>Hi</p>");
    expect(response.headers.get("x-kept")).toBe("yes");
    expect(response.headers.get("x-content-type-options")).toBe("nosniff");
    expect(response.headers.get("referrer-policy")).toBe("strict-origin-when-cross-origin");
    expect(response.headers.get("strict-transport-security")).toMatch(/^max-age=\d{8}$/);
    expect(response.headers.get("permissions-policy")).toContain("camera=()");
  });

  it("stops other sites from embedding the site", () => {
    const { headers } = withSecurityHeaders(page(), get("https://axiom.test/"));
    expect(headers.get("x-frame-options")).toBe("DENY");
    expect(directive(headers.get("content-security-policy"), "frame-ancestors")).toBe("'none'");
  });

  it.each(["https://x--1.lovable.app/", "https://1.lovableproject.com/"])(
    "lets the Lovable editor embed its own preview at %s",
    (url) => {
      const { headers } = withSecurityHeaders(page(), get(url));
      expect(headers.has("x-frame-options")).toBe(false);
      expect(directive(headers.get("content-security-policy"), "frame-ancestors")).toBeUndefined();
    },
  );

  it("does not mistake a lookalike address for Lovable", () => {
    const { headers } = withSecurityHeaders(page(), get("https://evil-lovable.app/"));
    expect(headers.get("x-frame-options")).toBe("DENY");
  });

  it("allows inline scripts only with the page's nonce", () => {
    const scripts = directive(contentSecurityPolicy("abc123"), "script-src");
    expect(scripts).toBe("'self' 'nonce-abc123' https://challenges.cloudflare.com");
    expect(directive(contentSecurityPolicy(), "script-src")).not.toContain("nonce");
  });

  it("keeps the policy a page already set for its nonce", () => {
    const response = page();
    response.headers.set("content-security-policy", contentSecurityPolicy("abc123"));
    const { headers } = withSecurityHeaders(response, get("https://axiom.test/"));
    expect(headers.get("content-security-policy")).toContain("'nonce-abc123'");
  });
});
