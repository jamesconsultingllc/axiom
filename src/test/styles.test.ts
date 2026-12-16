import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync(resolve(process.cwd(), "src/styles.css"), "utf8");

function block(source: string, header: string) {
  const start = source.indexOf(header);
  if (start < 0) throw new Error(`Missing ${header}`);
  const open = source.indexOf("{", start);
  let depth = 0;
  for (let i = open; i < source.length; i++) {
    if (source[i] === "{") depth++;
    if (source[i] === "}" && --depth === 0) return source.slice(open + 1, i);
  }
  throw new Error(`Unclosed ${header}`);
}

function declarations(source: string, selector: string) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const body = new RegExp(`(?:^|\\})${escaped}\\{([^}]*)\\}`).exec(source)?.[1];
  if (body === undefined) throw new Error(`Missing ${selector}`);
  return new Map(
    body
      .split(";")
      .filter(Boolean)
      .map((declaration): [string, string] => {
        const [property = "", ...value] = declaration.split(":");
        return [property.trim(), value.join(":").trim()];
      }),
  );
}

describe("mobile hero layout", () => {
  const mobile = block(css, "@media(max-width:640px)");

  it("grows with its content so stacked calls to action are never clipped", () => {
    const hero = declarations(mobile, ".hero");
    expect(hero.get("height")).toBe("auto");
    expect(hero.get("max-height")).toBe("none");
  });

  it("keeps the image caption clear of the calls to action", () => {
    const padding = declarations(mobile, ".hero-content").get("padding-bottom");
    expect(Number.parseInt(padding ?? "", 10)).toBeGreaterThanOrEqual(56);
  });
});

describe("readable text and visible focus", () => {
  it("sets no text smaller than 12px", () => {
    const sizes = Array.from(css.matchAll(/font-size:(\d+)px/g), (match) => Number(match[1]));
    expect(sizes.length).toBeGreaterThan(0);
    expect(sizes.filter((size) => size < 12)).toEqual([]);
  });

  it("uses a light focus ring on the photo and navy areas", () => {
    expect(css).toMatch(
      /:is\(\.hero,\.contact-band\) :is\(a,button\):focus-visible\{outline-color:var\(--primary-foreground\)\}/,
    );
  });

  it("puts the hero caption on its own dark backing", () => {
    const note = declarations(css.slice(css.indexOf(".hero-note{") - 1), ".hero-note");
    expect(note.get("background")).toBe("var(--hero-shade)");
    expect(note.has("opacity")).toBe(false);
  });
});
