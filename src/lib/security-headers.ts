const TURNSTILE = "https://challenges.cloudflare.com";

/** Hosts where the Lovable editor embeds this app and adds its own scripts. */
const LOVABLE_HOST = /\.(lovable\.app|lovableproject\.com)$/;

/**
 * The Content-Security-Policy for a page.
 *
 * @param nonce - The one-time value on this page's own inline scripts; without it none may run
 */
export function contentSecurityPolicy(nonce?: string): string {
  return [
    "default-src 'self'",
    `script-src 'self'${nonce ? ` 'nonce-${nonce}'` : ""} ${TURNSTILE}`,
    // React and Turnstile set inline styles.
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data:",
    `connect-src 'self' ${TURNSTILE}`,
    `frame-src ${TURNSTILE}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");
}

/**
 * Add the browser protections every response needs. `public/_headers` covers static files,
 * which Cloudflare serves without running the Worker.
 *
 * @param response - The response to protect; a policy it already has is kept for its nonce
 * @param request - Used to leave the Lovable editor able to embed its preview
 */
export function withSecurityHeaders(response: Response, request: Request): Response {
  // Some responses, such as redirects, have headers that cannot be changed in place.
  const secured = new Response(response.body, response);
  const { headers } = secured;
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set("Strict-Transport-Security", "max-age=31536000");
  headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=()");

  if (LOVABLE_HOST.test(new URL(request.url).hostname)) {
    headers.delete("Content-Security-Policy");
    return secured;
  }
  headers.set("X-Frame-Options", "DENY");
  if (!headers.has("Content-Security-Policy")) {
    headers.set("Content-Security-Policy", contentSecurityPolicy());
  }
  return secured;
}
