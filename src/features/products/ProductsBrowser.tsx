'use client'

import { useMemo, type ReactNode } from 'react'
import type { Product } from '@shared/types'
import { useProductFilters } from './useProductFilters'
import { filterProducts, deriveCategories } from './filterProducts'
import { ProductGrid } from './components/ProductGrid'
import { ProductFilters } from './components/ProductFilters'
import styles from './ProductsBrowser.module.css'

interface ProductsBrowserProps {
  /** The full product list, fetched + validated on the server and passed down. */
  products: Product[]
}

/**
 * Interactive PLP body (Client Component).
 *
 * Data is fetched on the server (see `app/page.tsx`) and handed in as a prop, so
 * this never refetches. Search + category filters live entirely in the URL
 * (`useProductFilters`); filtering is the pure `filterProducts` applied at
 * render, which keeps the interaction instant and the URL the source of truth.
 */
export function ProductsBrowser({ products }: ProductsBrowserProps): ReactNode {
  const { criteria, setQuery, toggleCategory, clearFilters, hasActiveFilters } = useProductFilters()

  const categories = useMemo(() => deriveCategories(products), [products])
  const visibleProducts = useMemo(() => filterProducts(products, criteria), [products, criteria])

  return (
    <>
      <ProductFilters
        query={criteria.query}
        categories={categories}
        selectedCategories={criteria.categories}
        onQueryChange={setQuery}
        onToggleCategory={toggleCategory}
      />

      <p className={styles.resultCount} role="status" aria-live="polite">
        {visibleProducts.length} product{visibleProducts.length === 1 ? '' : 's'}
      </p>

      {visibleProducts.length === 0 ? (
        <div className={styles.message}>
          <p>No products match your filters.</p>
          {hasActiveFilters ? (
            <button type="button" className={styles.retry} onClick={clearFilters}>
              Clear filters
            </button>
          ) : null}
        </div>
      ) : (
        <ProductGrid products={visibleProducts} highlightQuery={criteria.query} />
      )}
    </>
  )
}
