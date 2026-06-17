import type { ReactNode } from 'react'
import Link from 'next/link'

/**
 * Catch-all 404 page. Next sets the 404 status automatically for unmatched
 * routes and for `notFound()` calls.
 */
export default function NotFound(): ReactNode {
  return (
    <section aria-labelledby="notfound-title">
      <h1 id="notfound-title">Page not found</h1>
      <p>
        The page you are looking for does not exist. <Link href="/">Back to products</Link>.
      </p>
    </section>
  )
}
