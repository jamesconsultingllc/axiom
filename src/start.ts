import { createStart, createCsrfMiddleware, createMiddleware } from "@tanstack/react-start";

import { renderErrorPage } from "./lib/error-page";
import { contentSecurityPolicy } from "./lib/security-headers";

const errorMiddleware = createMiddleware().server(async ({ next }) => {
  try {
    return await next();
  } catch (error) {
    if (error != null && typeof error === "object" && "statusCode" in error) {
      throw error;
    }
    console.error(error);
    return new Response(renderErrorPage(), {
      status: 500,
      headers: { "content-type": "text/html; charset=utf-8" },
    });
  }
});

// Start installs this automatically when src/start.ts is absent; defining the
// file opts out, so re-add it explicitly to keep server functions protected
// from cross-site requests.
const csrfMiddleware = createCsrfMiddleware({
  filter: (ctx) => ctx.handlerType === "serverFn",
});

// Gives each page's inline scripts a one-time nonce, which src/router.tsx puts on them, and
// allows only those. src/server.ts adds the headers that need no nonce.
const cspMiddleware = createMiddleware().server(async ({ next }) => {
  const cspNonce = crypto.randomUUID();
  const result = await next({ context: { cspNonce } });
  const { headers } = result.response;
  if (headers.get("content-type")?.includes("text/html")) {
    headers.set("Content-Security-Policy", contentSecurityPolicy(cspNonce));
  }
  return result;
});

// requestMiddleware runs on every request. Append to this array, never replace it.
export const startInstance = createStart(() => ({
  requestMiddleware: [errorMiddleware, cspMiddleware, csrfMiddleware],
}));
