import { fireEvent, render, screen } from "@testing-library/react";
import { createMemoryHistory, RouterProvider } from "@tanstack/react-router";
import axe from "axe-core";
import { describe, expect, it, vi } from "vitest";
import { getRouter } from "@/router";

vi.mock("@/styles.css?url", () => ({ default: "/styles.css" }));

async function renderSite(path: string) {
  const router = getRouter();
  router.update({
    context: router.options.context,
    history: createMemoryHistory({ initialEntries: [path] }),
  });
  await router.load();
  render(<RouterProvider router={router} />, { container: document });
  await screen.findByRole("heading", { level: 1 });
}

/** jsdom does no layout, so contrast is checked in styles.test.ts and in a browser. */
async function violations() {
  const results = await axe.run(document, { rules: { "color-contrast": { enabled: false } } });
  return results.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((n) => n.target) }));
}

describe("Automated accessibility check", () => {
  it.each(["/", "/about", "/approach", "/opportunities", "/contact", "/privacy", "/not-a-page"])(
    "finds no violations on %s",
    async (path) => {
      await renderSite(path);
      expect(await violations()).toEqual([]);
    },
  );

  it("finds no violations with the mobile menu open", async () => {
    await renderSite("/");
    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
    expect(await violations()).toEqual([]);
  });

  it("finds no violations while the form shows errors", async () => {
    await renderSite("/contact");
    fireEvent.submit(document.querySelector("form")!);
    expect(screen.getByText("Please enter your name.")).toBeInTheDocument();
    expect(await violations()).toEqual([]);
  });
});
