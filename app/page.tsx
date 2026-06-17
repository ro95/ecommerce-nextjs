import { Suspense, type ReactNode } from 'react'
import type { Product } from '@shared/types'
import { fetchProducts } from '@/lib/server/fakestore'
import { ProductsBrowser } from '@/features/products/ProductsBrowser'
import { ProductGridSkeleton } from '@/features/products/components/ProductGrid'
import { RefreshButton } from '@/components/RefreshButton'
import styles from './page.module.css'

/**
 * Product List Page (route `/`) — a Server Component.
 *
 * Products are fetched + validated on the server (Next caches the upstream
 * `fetch`), so the HTML ships fully populated with zero client refetch. If the
 * upstream is down we degrade gracefully to an error state with a retry, rather
 * than failing the whole render.
 *
 * The interactive filtering lives in `ProductsBrowser` (a Client Component),
 * wrapped in `Suspense` because it reads the URL via `useSearchParams`.
 */
export default async function HomePage(): Promise<ReactNode> {
  let products: Product[]
  try {
    products = await fetchProducts()
  } catch {
    return (
      <section className={styles.page} aria-labelledby="plp-title">
        <h1 id="plp-title" className={styles.title}>
          Products
        </h1>
        <div role="alert" className={styles.message}>
          <p>We could not load the products. Please try again.</p>
          <RefreshButton className={styles.retry}>Retry</RefreshButton>
        </div>
      </section>
    )
  }

  return (
    <section className={styles.page} aria-labelledby="plp-title">
      <h1 id="plp-title" className={styles.title}>
        Products
      </h1>

      {products.length === 0 ? (
        <p className={styles.message}>No products available right now.</p>
      ) : (
        <Suspense fallback={<ProductGridSkeleton />}>
          <ProductsBrowser products={products} />
        </Suspense>
      )}
    </section>
  )
}
