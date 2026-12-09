// The Content-Security-Policy for pages.
//
// Cloudflare adds two scripts of its own to each page: bot detection (an inline
// script) and Web Analytics. A strict policy blocks inline scripts unless they
// carry a one-time code (a "nonce") that matches the policy, so each page gets a
// fresh nonce. Cloudflare reads it from the header and puts it on its scripts.

const ANALYTICS_SCRIPT = 'https://static.cloudflareinsights.com'
const ANALYTICS_REPORT = 'https://cloudflareinsights.com'

export function contentSecurityPolicy(nonce: string): string {
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' ${ANALYTICS_SCRIPT}`,
    `connect-src 'self' ${ANALYTICS_REPORT}`,
    "style-src 'self'",
    "img-src 'self' data:",
    "font-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; ')
}

export function newNonce(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  return btoa(String.fromCharCode(...bytes))
}

/** Pages get the policy with their nonce; images, scripts and other files pass through as they are. */
export function withPagePolicy(response: Response, nonce: string): Response {
  const isPage = (response.headers.get('content-type') ?? '').includes('text/html')
  if (!isPage) return response

  const headers = new Headers(response.headers)
  headers.set('Content-Security-Policy', contentSecurityPolicy(nonce))
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers })
}
