import { render, screen, within } from "@testing-library/react";
import { createMemoryHistory, RouterProvider } from "@tanstack/react-router";
import { describe, expect, it, vi } from "vitest";
import { getRouter } from "@/router";

vi.mock("@/styles.css?url", () => ({ default: "/styles.css" }));

async function open(path: string) {
  const router = getRouter();
  router.update({
    context: router.options.context,
    history: createMemoryHistory({ initialEntries: [path] }),
  });
  await router.load();
  render(<RouterProvider router={router} />, { container: document });
  return screen.findByRole("main");
}
const meta = (key: string) =>
  document.head
    .querySelector(`meta[property="${key}"],meta[name="${key}"]`)
    ?.getAttribute("content");

describe("Website direction", () => {
  it("sends the home hero actions to Contact and Our Approach", async () => {
    const main = await open("/");
    expect(within(main).getByRole("heading", { level: 1 })).toHaveTextContent(
      /Where vision\s*takes form/i,
    );
    expect(within(main).getByRole("link", { name: "Discuss an Opportunity" })).toHaveAttribute(
      "href",
      "/contact",
    );
    expect(within(main).getByRole("link", { name: "Our Approach" })).toHaveAttribute(
      "href",
      "/approach",
    );
    expect(main).toHaveTextContent("Gammon Theology Center under Bryson Constructors");
    expect(main).not.toHaveTextContent(/development interest$/i);
  });

  it("links each home focus card to a section that exists on Opportunities", async () => {
    const main = await open("/");
    const hashes = within(main)
      .getAllByRole("link")
      .map((link) => link.getAttribute("href") ?? "")
      .filter((href) => href.startsWith("/opportunities#"))
      .map((href) => href.split("#")[1]!);
    expect(new Set(hashes).size).toBe(3);
    await open("/opportunities");
    for (const id of hashes) expect(document.getElementById(id)).not.toBeNull();
  });

  it("removes the closing banner where it repeats the page", async () => {
    for (const path of ["/", "/about", "/approach"]) {
      await open(path);
      expect(screen.getByText("Great places start with a conversation.")).toBeInTheDocument();
    }
    for (const path of ["/contact", "/opportunities"]) {
      await open(path);
      expect(screen.queryByText("Great places start with a conversation.")).toBeNull();
    }
    const main = screen.getByRole("main");
    expect(within(main).getAllByRole("link", { name: "Connect with Axiom" })).toHaveLength(1);
  });

  it("separates founder experience from Axiom's portfolio", async () => {
    const main = await open("/about");
    expect(main).toHaveTextContent("Our mission is to transform vision into enduring real estate");
    expect(main).toHaveTextContent("founded EME Investment Group, LLC in 2019");
    const experience = within(main).getByRole("list", { name: "Founder experience" });
    expect(within(experience).getAllByRole("listitem")).toHaveLength(3);
    expect(experience).toHaveTextContent("not an Axiom asset");
    expect(main).not.toHaveTextContent(/James also/);
  });

  it("adds four steps after the five criteria", async () => {
    const main = await open("/approach");
    const steps = within(main).getByRole("list", { name: "What happens after an introduction" });
    expect(steps.tagName).toBe("OL");
    expect(within(steps).getAllByRole("listitem")).toHaveLength(4);
    expect(main).toHaveTextContent("do not constitute a commitment to acquire, fund or execute");
  });

  it("presents Jackson as a market of interest and keeps mixed-use and phased work", async () => {
    const main = await open("/opportunities");
    expect(main).toHaveTextContent("Tax Allocation Districts (TADs), designated areas");
    expect(main).toHaveTextContent("Jackson, Mississippi");
    expect(main).toHaveTextContent(/mixed-use/i);
    expect(main).toHaveTextContent(/phased/i);
    expect(main).not.toHaveTextContent(/corridors and Tax Allocation/);
  });

  it.each(["/", "/about", "/approach", "/opportunities", "/contact", "/privacy"])(
    "gives %s a share preview and no unapproved or empty links",
    async (path) => {
      await open(path);
      expect(meta("og:title")).toContain("Axiom Development Partners");
      expect(meta("og:image")).toMatch(/^https:\/\/.+\/brand\/social-preview\.png$/);
      expect(meta("twitter:image")).toBe(meta("og:image"));
      expect(meta("og:url")).toMatch(/^https:\/\//);
      for (const link of screen.getAllByRole("link")) {
        expect(link.getAttribute("href")).toMatch(/^(\/|#main-content|mailto:contact@)/);
      }
      expect(screen.queryByRole("link", { name: /Company profile/ })).toBeNull();
      const footer = screen.getByRole("contentinfo");
      expect(within(footer).getByRole("link", { name: "Privacy Policy" })).toBeInTheDocument();
      expect(within(footer).getByRole("link", { name: /contact@/ })).toBeInTheDocument();
    },
  );

  it("shows the inquiry form beside the email alternative", async () => {
    const main = await open("/contact");
    expect(within(main).getByRole("button", { name: "Send inquiry" })).toBeInTheDocument();
    expect(within(main).getAllByRole("link", { name: /contact@/ }).length).toBeGreaterThan(0);
    expect(main).not.toHaveTextContent(/site control/i);
    expect(main.querySelector('input[type="file"]')).toBeNull();
  });
});
