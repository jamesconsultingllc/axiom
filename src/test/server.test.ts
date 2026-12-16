import { beforeEach, describe, expect, it, vi } from "vitest";

const entry = vi.hoisted(() => ({ fetch: vi.fn() }));
vi.mock("@tanstack/react-start/server-entry", () => ({ default: entry }));

// server.ts wraps console.error when it loads; keep this spy for the whole file because
// restoring it would also remove that wrapper.
const logged = vi.spyOn(console, "error").mockImplementation(() => {});
const { default: server } = await import("../server");

const swallowedByH3 = () =>
  new Response(JSON.stringify({ unhandled: true, message: "HTTPError" }), {
    status: 500,
    headers: { "content-type": "application/json" },
  });
const request = (name: string) => new Request(`https://axiom.test/${name}`);
const occurrences = (text: string) =>
  logged.mock.calls.flat().filter((message) => String(message).includes(text)).length;

describe("Worker server entry", () => {
  beforeEach(() => {
    logged.mockClear();
    entry.fetch.mockReset();
  });

  it("reports each request's own error when failures interleave", async () => {
    let release!: () => void;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    entry.fetch.mockImplementation(async (incoming: Request) => {
      const name = new URL(incoming.url).pathname.slice(1);
      console.error(new Error(`failure in request ${name}`));
      if (name === "slow") await gate;
      return swallowedByH3();
    });

    const slow = server.fetch(request("slow"), {}, {});
    const fast = server.fetch(request("fast"), {}, {});
    expect((await fast).status).toBe(500);
    release();
    const page = await slow;

    expect(page.status).toBe(500);
    expect(await page.text()).toContain("This page didn't load");
    expect(occurrences("failure in request slow")).toBe(2);
    expect(occurrences("failure in request fast")).toBe(2);
    expect(occurrences("h3 swallowed SSR error")).toBe(0);
  });

  it("does not blame a request for an error logged outside it", async () => {
    console.error(new Error("logged before the request"));
    entry.fetch.mockResolvedValue(swallowedByH3());

    await server.fetch(request("page"), {}, {});

    expect(occurrences("logged before the request")).toBe(1);
    expect(occurrences("h3 swallowed SSR error")).toBe(1);
  });
});

describe("Security headers on every Worker response", () => {
  it("protects pages and the error page", async () => {
    entry.fetch.mockResolvedValueOnce(new Response("page"));
    const page = await server.fetch(request("page"), {}, {});
    entry.fetch.mockRejectedValueOnce(new Error("broken"));
    const failure = await server.fetch(request("page"), {}, {});
    expect(failure.status).toBe(500);
    for (const { headers } of [page, failure]) {
      expect(headers.get("content-security-policy")).toContain("frame-ancestors 'none'");
      expect(headers.get("x-content-type-options")).toBe("nosniff");
    }
  });
});
