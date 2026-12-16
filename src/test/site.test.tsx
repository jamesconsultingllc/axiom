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
  it("links the Axiom browser icons and install manifest on a deep link", async () => {
    await renderSite("/about");
    const icons = document.head.querySelectorAll<HTMLLinkElement>('link[rel="icon"]');
    expect(Array.from(icons, (icon) => icon.getAttribute("href"))).toEqual(
      expect.arrayContaining([
        "/favicon.ico",
        "/favicon.svg",
        "/favicon-32x32.png",
        "/favicon-16x16.png",
      ]),
    );
    expect(document.head.querySelector('link[rel="apple-touch-icon"]')).toHaveAttribute(
      "href",
      "/apple-touch-icon.png",
    );
    expect(document.head.querySelector('link[rel="manifest"]')).toHaveAttribute(
      "href",
      "/site.webmanifest",
    );
  });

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

  it("keeps every call-to-action at least 44px tall", async () => {
    await renderSite("/");
    const actions = await screen.findAllByRole("link", {
      name: /Discover our approach|Partner with Axiom|Explore a partnership/,
    });
    expect(actions).toHaveLength(3);
    for (const action of actions) {
      const heights = action.className.split(" ").filter((name) => /^h-\d+$/.test(name));
      expect(heights).toEqual(["h-11"]);
    }
  });

  it("keeps the missing-page action at least 44px tall", async () => {
    await renderSite("/not-a-page");
    const action = await screen.findByRole("link", { name: "Go home" });
    const heights = action.className.split(" ").filter((name) => /^h-\d+$/.test(name));
    expect(heights).toEqual(["h-11"]);
  });

  it("gives the footer profile link a 44px touch target", async () => {
    await renderSite("/");
    const link = await screen.findByRole("link", { name: /Company profile/ });
    expect(link).toHaveClass("inline-flex", "items-center", "min-h-11", "min-w-11");
  });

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
