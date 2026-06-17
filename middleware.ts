import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

/**
 * Per-request Content-Security-Policy (nonce-based).
 *
 * Applied in PRODUCTION only. In development the CSP is deliberately NOT
 * enforced: Next's dev runtime (HMR, React Fast Refresh) injects inline scripts
 * and uses `eval`, which a strict `script-src` would break. The prod path is
 * the one we ship and audit — mirroring the original custom-server policy.
 *
 * Next reads the `Content-Security-Policy` request header and stamps the nonce
 * onto every script tag it emits, so a strict, inline-safe policy needs no
 * `'unsafe-inline'` for scripts.
 *
 *  - default-src 'self'                  same-origin baseline.
 *  - script-src 'self' 'nonce-…' 'strict-dynamic'
 *                                        only nonce-tagged scripts (Next's) plus
 *                                        what they load; no inline/eval.
 *  - style-src 'self' 'unsafe-inline'    Next + CSS Modules inline critical
 *                                        styles; styles can't exfiltrate data.
 *  - img-src 'self' https://fakestoreapi.com data:
 *                                        product photos go through the Next image
 *                                        optimizer (same-origin /_next/image) and
 *                                        are fetched from FakeStore server-side.
 *  - connect-src 'self'                  the client only calls our own origin.
 *  - font-src 'self' data:               self-hosted (@fontsource) / inlined.
 *  - object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'
 *  - upgrade-insecure-requests           force https for subresources over TLS.
 */
export function middleware(request: NextRequest): NextResponse {
  if (process.env.NODE_ENV !== 'production') {
    return NextResponse.next()
  }

  const nonce = Buffer.from(crypto.randomUUID()).toString('base64')
  const csp = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' https://fakestoreapi.com data:",
    "connect-src 'self'",
    "font-src 'self' data:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    'upgrade-insecure-requests',
  ].join('; ')

  const requestHeaders = new Headers(request.headers)
  requestHeaders.set('x-nonce', nonce)
  requestHeaders.set('Content-Security-Policy', csp)

  const response = NextResponse.next({ request: { headers: requestHeaders } })
  response.headers.set('Content-Security-Policy', csp)
  return response
}

export const config = {
  // Run on documents, not on static assets / the image optimizer output.
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
