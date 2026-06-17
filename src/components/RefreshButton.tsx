'use client'

import type { ReactNode } from 'react'
import { useRouter } from 'next/navigation'

interface RefreshButtonProps {
  className?: string
  children: ReactNode
}

/**
 * Minimal client affordance to re-run a failed Server Component render.
 *
 * `router.refresh()` re-fetches the current route on the server (re-running the
 * product fetch) without a full reload — the graceful-degradation retry for the
 * PLP error state.
 */
export function RefreshButton({ className, children }: RefreshButtonProps): ReactNode {
  const router = useRouter()
  return (
    <button type="button" className={className} onClick={() => router.refresh()}>
      {children}
    </button>
  )
}
