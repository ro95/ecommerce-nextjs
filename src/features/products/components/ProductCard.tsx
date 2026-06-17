import type { ReactNode } from 'react'
import Image from 'next/image'
import type { Product } from '@shared/types'
import { formatPrice } from '@/lib/format'
import { useCart } from '@/features/cart/useCart'
import { Rating } from './Rating'
import { HighlightedText } from './HighlightedText'
import styles from './ProductCard.module.css'

/** Responsive image hint: ~2 columns under 768px, a fixed box above. */
const IMAGE_SIZES = '(max-width: 768px) 45vw, 240px'

interface ProductCardProps {
  product: Product
  /**
   * Eager-load above-the-fold images (first row) to improve LCP; lazy-load the
   * rest. The grid passes `priority` for the first N cards.
   */
  priority?: boolean
  /** Active search term — highlights the matching substring in the title. */
  highlightQuery?: string
}

export function ProductCard({
  product,
  priority = false,
  highlightQuery = '',
}: ProductCardProps): ReactNode {
  const { addProduct } = useCart()

  return (
    <article className={styles.card}>
      <div className={styles.media}>
        <Image
          className={styles.image}
          src={product.image}
          alt={product.title}
          fill
          sizes={IMAGE_SIZES}
          priority={priority}
        />
      </div>
      <div className={styles.body}>
        <h2 className={styles.title} title={product.title}>
          <HighlightedText text={product.title} query={highlightQuery} />
        </h2>
        <Rating rating={product.rating} />
        <div className={styles.footer}>
          <span className={styles.price}>{formatPrice(product.price)}</span>
          <button type="button" className={styles.addButton} onClick={() => addProduct(product)}>
            Add to cart
            <span className={styles.srOnly}> {product.title}</span>
          </button>
        </div>
      </div>
    </article>
  )
}
