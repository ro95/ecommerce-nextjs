'use client'

import { useReportWebVitals } from 'next/web-vitals'

/**
 * Core Web Vitals reporting (client-only), wired through Next's built-in
 * `useReportWebVitals` (no manual `web-vitals` subscription needed).
 *
 * Default handler: a single readable console line per metric. To ship metrics
 * to a backend, swap the body for a `navigator.sendBeacon('/api/vitals', …)` —
 * `sendBeacon` survives page unload, which matters for late-finalized metrics
 * like CLS/LCP. No endpoint exists yet, so we only log.
 */
export function WebVitalsReporter(): null {
  useReportWebVitals((metric: { name: string; value: number }) => {
    const value = metric.name === 'CLS' ? metric.value.toFixed(4) : Math.round(metric.value)
    console.info(`[web-vitals] ${metric.name}: ${String(value)}`)
  })

  return null
}
