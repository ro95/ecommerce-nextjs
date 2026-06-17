import type { ReactNode } from 'react'
import type { Metadata } from 'next'
import { headers } from 'next/headers'
import '@fontsource/poppins/latin-400.css'
import '@fontsource/poppins/latin-500.css'
import '@fontsource/poppins/latin-600.css'
import '@fontsource/poppins/latin-700.css'
import '@/styles/global.css'
import { CartProvider } from '@/features/cart/CartProvider'
import { Header } from '@/components/layout/Header'
import { CartSyncStatus } from '@/features/cart/components/CartSyncStatus'
import { WebVitalsReporter } from '@/components/WebVitalsReporter'
import styles from '@/components/layout/Layout.module.css'

const MAIN_CONTENT_ID = 'main-content'

export const metadata: Metadata = {
  title: 'Carrefour — Gallery',
  description: 'A product gallery and cart demo, server-rendered with Next.js.',
}

/**
 * Root layout (Server Component): the app shell shared by every route.
 *
 * `CartProvider` (a Client Component) wraps the tree so the single cart machine
 * is available app-wide; the server subtrees (`Header`, the routed `children`)
 * are passed through as children, which is the canonical RSC composition.
 *
 * `CartSyncStatus` lives here (not per-route) so a failed cart sync is surfaced
 * from any page, including an add-to-cart failure triggered on the PLP.
 */
export default async function RootLayout({
  children,
}: {
  children: ReactNode
}): Promise<ReactNode> {
  // Reading the per-request CSP nonce opts every route into dynamic rendering.
  // This is REQUIRED for nonce-based CSP: Next can only stamp the nonce onto its
  // <script> tags when the HTML is produced per request. A statically prerendered
  // page carries no nonce, so `script-src 'strict-dynamic'` blocks every script
  // and the client never hydrates (the PLP would stay stuck on its skeleton).
  // The upstream `fetch` stays cached (revalidate), so per-request rendering does
  // not translate into per-request upstream calls.
  await headers()

  return (
    <html lang="en">
      <body>
        <CartProvider>
          <a className={styles.skipLink} href={`#${MAIN_CONTENT_ID}`}>
            Skip to main content
          </a>
          <Header />
          <main id={MAIN_CONTENT_ID} className={styles.main} tabIndex={-1}>
            <CartSyncStatus />
            {children}
          </main>
          <WebVitalsReporter />
        </CartProvider>
      </body>
    </html>
  )
}
