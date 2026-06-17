import { z } from 'zod'

/**
 * Server-side input contract for the cart sync Server Action.
 *
 * Validated at the trust boundary: anything reaching the action is well-typed
 * and bounded (positive integer ids, positive integer quantities, sane caps to
 * reject absurd payloads). The endpoint syncs the FULL cart after every
 * mutation, so an EMPTY cart is a legitimate body (it is what "remove the last
 * item" produces) — no minimum item count is required.
 */
export const CartItemInputSchema = z.object({
  productId: z.number().int().positive(),
  quantity: z.number().int().positive().max(999),
})

export const CartInputSchema = z.object({
  items: z.array(CartItemInputSchema).max(100),
})

export type CartInput = z.infer<typeof CartInputSchema>
