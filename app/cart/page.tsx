import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { CartView } from '@/features/cart/CartView'

export const metadata: Metadata = {
  title: 'Cart — Carrefour Gallery',
}

export default function CartPage(): ReactNode {
  return <CartView />
}
