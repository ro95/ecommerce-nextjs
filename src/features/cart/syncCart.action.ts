'use server'

import { CartInputSchema } from './cartInput'

export interface SyncCartResult {
  ok: true
  totalQuantity: number
}

/**
 * Cart sync Server Action.
 *
 * Replaces the old BFF `POST /api/cart`. FakeStore's write endpoints don't
 * persist (documented in CLAUDE.md), so this intentionally validates the
 * normalized cart and echoes a stable success envelope. The client's XState
 * machine uses it as the optimistic-update target: a thrown error (validation
 * failure, or a forced debug error on the client) drives the rollback path.
 *
 * Never trust the wire shape: the input is re-validated with Zod at this trust
 * boundary before anything else runs.
 */
// Server Actions must be declared `async` even when the body is synchronous
// (Next requires it for the RPC boundary); the validation/echo is sync here.
// eslint-disable-next-line @typescript-eslint/require-await
export async function syncCartAction(input: unknown): Promise<SyncCartResult> {
  const parsed = CartInputSchema.safeParse(input)
  if (!parsed.success) {
    throw new Error('Invalid cart payload')
  }

  const totalQuantity = parsed.data.items.reduce((sum, item) => sum + item.quantity, 0)
  return { ok: true, totalQuantity }
}
