'use client'

import type { ReactNode } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { CartBadge } from '@/features/cart/components/CartBadge'
import styles from './Header.module.css'

function navLinkClassName(isActive: boolean): string {
  // CSS-module access is `string | undefined` under noUncheckedIndexedAccess;
  // filter falsy values so the joined className never contains "undefined".
  return [styles.navLink, isActive && styles.navLinkActive].filter(Boolean).join(' ')
}

/**
 * Global site header. A Client Component because the active-link state is
 * derived from the current pathname (`usePathname`); the cart count badge
 * occupies a reserved fixed-size slot so revealing it causes no layout shift.
 */
export function Header(): ReactNode {
  const pathname = usePathname()
  const isHome = pathname === '/'
  const isCart = pathname.startsWith('/cart')

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link href="/" className={styles.brand}>
          Carrefour eshop
        </Link>
        <nav className={styles.nav} aria-label="Primary">
          <Link
            href="/"
            className={navLinkClassName(isHome)}
            aria-current={isHome ? 'page' : undefined}
          >
            Products
          </Link>
          <Link
            href="/cart"
            className={navLinkClassName(isCart)}
            aria-current={isCart ? 'page' : undefined}
          >
            Cart
            {/* Reserved fixed-size slot → revealing the badge causes no CLS. */}
            <span className={styles.cartSlot}>
              <CartBadge />
            </span>
          </Link>
        </nav>
      </div>
    </header>
  )
}
