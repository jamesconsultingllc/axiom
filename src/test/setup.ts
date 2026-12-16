import "@testing-library/jest-dom/vitest";
import { vi } from "vitest";

// TanStack Start's compiler, which component tests do not run, splits this into browser and server
// code. csp-nonce.test.ts covers the real one.
vi.mock("@/lib/csp-nonce", () => ({ getCspNonce: () => undefined }));

// Server tests run in Node, which has no window.
if (typeof window !== "undefined") {
  Object.defineProperty(window, "scrollTo", {
    writable: true,
    value: () => {},
  });

  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => {},
    }),
  });
}
