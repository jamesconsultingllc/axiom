import { describe, expect, it } from "vitest";
import { phoneHref } from "@/lib/phone";

describe("Phone numbers", () => {
  it.each([
    ["(404) 555-0142", "tel:+14045550142"],
    ["404.555.0142", "tel:+14045550142"],
    ["1 404 555 0142", "tel:+14045550142"],
    ["+1 404-555-0142", "tel:+14045550142"],
    ["404\u2011555\u20110142", "tel:+14045550142"],
    ["404-555-0142 ext. 12", "tel:+14045550142"],
    ["+44 20 7946 0958", "tel:+442079460958"],
  ])("dials %s", (input, href) => expect(phoneHref(input)).toBe(href));

  it.each([
    "",
    "555-0142",
    "104-555-0142",
    "404-155-0142",
    "call me",
    "404-555-0142 <b>",
    "+123",
    "+1 404 555",
    "+0123456789",
    "+1234567890123456",
    "javascript:alert(1)",
  ])("does not offer to dial %j", (input) => expect(phoneHref(input)).toBeNull());
});
