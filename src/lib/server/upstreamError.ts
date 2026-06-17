/**
 * Typed error for upstream (FakeStore) failures.
 *
 * Carrying a `kind` lets callers (Server Components, route handlers) decide how
 * to degrade — render an error state, a 404, or a retry affordance — without
 * leaking the underlying cause or a stack trace to the client.
 */
export type UpstreamErrorKind =
  | 'not_found' // upstream returned 404 — the resource genuinely doesn't exist
  | 'bad_gateway' // upstream reachable but errored / returned a non-OK status
  | 'timeout' // upstream did not respond within the deadline
  | 'invalid_payload' // upstream responded but the body failed Zod validation

export class UpstreamError extends Error {
  readonly kind: UpstreamErrorKind

  constructor(kind: UpstreamErrorKind, message: string, options?: { cause?: unknown }) {
    super(message, options)
    this.name = 'UpstreamError'
    this.kind = kind
  }
}
