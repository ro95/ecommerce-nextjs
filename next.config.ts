import type { NextConfig } from 'next'

/**
 * Next.js configuration.
 *
 * Security headers are split in two:
 *  - the static, non-nonce headers live here (`headers()`),
 *  - the Content-Security-Policy is per-request (nonce-based) and is set in
 *    `middleware.ts`, which is the Next-recommended way to ship a strict,
 *    inline-script-safe CSP (Next injects the nonce into its own scripts).
 *
 * `fakestoreapi.com` is whitelisted for the image optimizer so `next/image`
 * can fetch + optimize the product photos; it is the only external origin.
 */
const securityHeaders = [
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=15552000; includeSubDomains' },
  { key: 'X-DNS-Prefetch-Control', value: 'off' },
]

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Pin the tracing root to this project (multiple lockfiles exist on the host).
  outputFileTracingRoot: __dirname,
  images: {
    remotePatterns: [{ protocol: 'https', hostname: 'fakestoreapi.com' }],
  },
  // eslint-disable-next-line @typescript-eslint/require-await -- Next's `headers` config must return a Promise
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }]
  },
}

export default nextConfig
