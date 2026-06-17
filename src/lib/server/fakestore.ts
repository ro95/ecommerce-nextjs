import 'server-only'
import type { z } from 'zod'
import { ProductSchema, ProductListSchema } from '@shared/types'
import type { Product } from '@shared/types'
import { UpstreamError } from './upstreamError'

/**
 * Server-only data layer for products — the single place we talk to FakeStore.
 *
 * Responsibilities (and nothing else):
 *  - perform the request with `fetch`, leaning on Next's built-in fetch cache
 *    (`next.revalidate`) instead of a hand-rolled in-memory TTL cache,
 *  - enforce a hard timeout via `AbortSignal.timeout` so a hung upstream can't
 *    hang the render,
 *  - validate the JSON body against the SHARED Zod schema before it leaves this
 *    module, so the rest of the app only ever sees trusted, typed data,
 *  - translate every failure mode into a typed `UpstreamError`.
 *
 * `server-only` guarantees this never gets bundled into a Client Component.
 */

/** Base URL of the upstream product API (FakeStore by default). No secrets: it is a public API. */
const UPSTREAM_API_URL = (process.env.UPSTREAM_API_URL ?? 'https://fakestoreapi.com').replace(
  /\/+$/,
  '',
)

/** Upstream request timeout (ms) — never let a hung upstream hang the render. */
const UPSTREAM_TIMEOUT_MS = Number(process.env.UPSTREAM_TIMEOUT_MS) || 8_000

/** Seconds Next serves the cached payload before revalidating in the background. */
const REVALIDATE_SECONDS = Number(process.env.PRODUCTS_REVALIDATE_S) || 60

async function fetchAndValidate<T>(path: string, schema: z.ZodType<T>): Promise<T> {
  const url = `${UPSTREAM_API_URL}${path}`

  let response: Response
  try {
    response = await fetch(url, {
      headers: { accept: 'application/json' },
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      next: { revalidate: REVALIDATE_SECONDS },
    })
  } catch (cause) {
    if (cause instanceof DOMException && cause.name === 'TimeoutError') {
      throw new UpstreamError('timeout', `Upstream timed out: ${path}`, { cause })
    }
    throw new UpstreamError('bad_gateway', `Upstream request failed: ${path}`, { cause })
  }

  if (response.status === 404) {
    throw new UpstreamError('not_found', `Upstream resource not found: ${path}`)
  }
  if (!response.ok) {
    throw new UpstreamError(
      'bad_gateway',
      `Upstream responded ${String(response.status)} for ${path}`,
    )
  }

  // FakeStore quirk: an unknown id returns `200` with an EMPTY body (no JSON),
  // not a 404. Read as text first so we can distinguish "empty" (not found) from
  // "malformed JSON" (a genuine upstream fault → bad gateway).
  const raw = await response.text()
  if (raw.trim() === '') {
    throw new UpstreamError('not_found', `Upstream returned an empty body for ${path}`)
  }

  let body: unknown
  try {
    body = JSON.parse(raw)
  } catch (cause) {
    throw new UpstreamError('bad_gateway', `Upstream returned non-JSON for ${path}`, {
      cause,
    })
  }

  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    throw new UpstreamError('invalid_payload', `Upstream payload failed validation for ${path}`, {
      cause: parsed.error,
    })
  }
  return parsed.data
}

/** Fetch + validate the full product list. */
export function fetchProducts(): Promise<Product[]> {
  return fetchAndValidate('/products', ProductListSchema)
}

/**
 * Fetch + validate a single product by id. Unknown ids surface as `not_found`
 * (FakeStore returns `200` with an empty body; a `null`/non-product body that
 * fails validation is also treated as "no such product").
 */
export async function fetchProductById(id: number): Promise<Product> {
  const path = `/products/${String(id)}`
  try {
    return await fetchAndValidate(path, ProductSchema)
  } catch (error) {
    if (error instanceof UpstreamError && error.kind === 'invalid_payload') {
      throw new UpstreamError('not_found', `Product ${String(id)} not found`, {
        cause: error,
      })
    }
    throw error
  }
}
