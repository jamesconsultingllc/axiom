import { describe, expect, it } from "vitest";
import { renderErrorPage } from "@/lib/error-page";

describe("fallback error page", () => {
  it("keeps its actions at least 44px tall", () => {
    expect(renderErrorPage()).toMatch(/a, button \{[^}]*min-height: 2\.75rem;/);
  });

  it("works without inline scripts, which the content policy blocks", () => {
    expect(renderErrorPage()).not.toMatch(/<script|\son\w+=/);
    expect(renderErrorPage()).toContain('<a class="primary" href="">Try again</a>');
  });
});
