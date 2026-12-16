// @vitest-environment node
import type { AddressInfo } from "node:net";
import { createServer, type ViteDevServer } from "vite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

// Runs the real TanStack Start pipeline, compiler included, because a nonce that differs between
// the header and the page would stop every script while the mocked tests still pass.
let vite: ViteDevServer;
let origin: string;

beforeAll(async () => {
  vite = await createServer({
    configFile: "vite.config.ts",
    logLevel: "error",
    server: { port: 0, host: "127.0.0.1", strictPort: false },
  });
  await vite.listen();
  origin = `http://127.0.0.1:${(vite.httpServer!.address() as AddressInfo).port}`;
}, 60_000);
afterAll(() => vite?.close());

async function load(path: string) {
  const response = await fetch(origin + path, { headers: { accept: "text/html" } });
  const policy = response.headers.get("content-security-policy") ?? "";
  const tags = (await response.text()).match(/<script\b[^>]*>/g) ?? [];
  return {
    nonce: /'nonce-([^']+)'/.exec(policy)?.[1],
    scripts: tags.map((tag) => ({ tag, nonce: /\bnonce="([^"]*)"/.exec(tag)?.[1] })),
  };
}

describe("Content policy nonce on rendered pages", () => {
  it.each(["/", "/contact", "/not-a-page"])(
    "matches the nonce on every script of %s",
    async (path) => {
      const { nonce, scripts } = await load(path);
      expect(nonce).toBeTruthy();
      expect(scripts.length).toBeGreaterThan(0);
      expect(scripts.filter((script) => script.nonce !== nonce)).toEqual([]);
    },
    60_000,
  );

  it("is new for every request, including simultaneous ones", async () => {
    const pages = await Promise.all([load("/"), load("/about"), load("/")]);
    expect(new Set(pages.map((page) => page.nonce)).size).toBe(3);
    for (const { nonce, scripts } of pages) {
      expect(scripts.every((script) => script.nonce === nonce)).toBe(true);
    }
  }, 60_000);
});
