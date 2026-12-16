import { fireEvent, render, screen } from "@testing-library/react";
import { createMemoryHistory, RouterProvider } from "@tanstack/react-router";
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
}

describe("Axiom site navigation", () => {
  it("gives a missing page a single descriptive title", async () => {
    await renderSite("/not-a-page");
    expect(await screen.findByRole("main")).toHaveTextContent("Page not found");
    expect(document.querySelectorAll("title")).toHaveLength(1);
    expect(document.title).toContain("Page not found");
  });

  it.each(["/", "/about", "/approach", "/contact", "/opportunities"])(
    "provides a skip link and a unique page heading on %s",
    async (path) => {
      await renderSite(path);
      expect(await screen.findByRole("heading", { level: 1 })).toBeInTheDocument();
      const main = screen.getByRole("main");
      expect(main).toHaveAttribute("tabindex", "-1");
      expect(screen.getByRole("link", { name: "Skip to main content" })).toHaveAttribute(
        "href",
        `#${main.id}`,
      );
    },
  );

  it("opens the mobile links after the toggle and returns focus on Escape", async () => {
    await renderSite("/");
    const toggle = await screen.findByRole("button", { name: "Open menu" });
    fireEvent.click(toggle);
    const nav = screen.getByRole("navigation");
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(toggle.compareDocumentPosition(nav) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    fireEvent.keyDown(nav, { key: "Escape" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveFocus();
  });
});
