import { describe, expect, it } from "vitest";
import { contactEmailHref } from "@/lib/contact";

describe("Axiom contact", () => {
  it("addresses property and partnership emails to the supplied public inbox", () => {
    expect(contactEmailHref).toBe("mailto:contact@axiomdevelop.com");
  });
});
