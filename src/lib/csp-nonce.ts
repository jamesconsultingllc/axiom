import { createIsomorphicFn, getGlobalStartContext } from "@tanstack/react-start";

/** The nonce src/start.ts made for this request. The browser reads it from the page instead. */
export const getCspNonce = createIsomorphicFn()
  .client((): string | undefined => undefined)
  .server(() => (getGlobalStartContext() as { cspNonce?: string } | undefined)?.cspNonce);
