"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { toast } from "sonner"
import { z } from "zod"

import { getSessionId } from "@/lib/session"
import {
  applyOrderToCart,
  captureCheckoutCartLine,
} from "@/modules/cart/lib/cart-store"
import type { CartLineId } from "@/modules/cart/lib/cart"
import {
  getCheckoutReceipt,
  orderProductAction,
  type CheckoutReceipt,
} from "@/modules/public/actions"
import {
  orderPayloadSchema,
  type OrderPayload,
} from "@/modules/public/schemas/checkout"

const attemptSchema = z.object({
  key: z.uuid(),
  phase: z.enum(["ready", "sent", "confirmed"]),
  cart: z
    .object({
      id: z.object({ productId: z.string(), variantId: z.string().nullable() }),
      quantity: z.number().int().positive(),
      generation: z.string().optional(),
    })
    .optional(),
})
type Attempt = z.infer<typeof attemptSchema>

const draftSchema = z.object({ key: z.uuid(), payload: orderPayloadSchema })

type Status =
  | { kind: "checking" | "ready" | "unavailable" | "changed" }
  | { kind: "unconfirmed"; hasDraft: boolean }
  | { kind: "complete"; receipt: CheckoutReceipt }

function readAttempt(scope: string) {
  const raw = window.localStorage.getItem(scope)
  return raw === null ? null : attemptSchema.parse(JSON.parse(raw))
}

function writeAttempt(scope: string, attempt: Attempt) {
  window.localStorage.setItem(scope, JSON.stringify(attempt))
}

function readDraft(scope: string, key: string) {
  const raw = window.sessionStorage.getItem(scope)
  if (raw === null) return undefined
  const draft = draftSchema.parse(JSON.parse(raw))
  return draft.key === key ? draft.payload : undefined
}

export function useCheckoutAttempt(
  buyerId: string | undefined,
  shop: string,
  slug: string
) {
  // A product slug is stable within its shop, even if it is no longer listed.
  const scope = JSON.stringify(["dealhay:checkout:v1", buyerId, shop, slug])
  const [status, setStatus] = useState<Status>({ kind: "checking" })
  const [formVersion, setFormVersion] = useState(0)
  const observedKey = useRef<string | null | undefined>(undefined)
  const operating = useRef(false)

  const withAttempt = useCallback(
    async <T>(action: (session: string) => Promise<T>) => {
      const session = getSessionId()
      if (!buyerId || !session) {
        toast.error("Vui lòng đăng nhập để đặt hàng.")
        return
      }
      if (operating.current) return
      operating.current = true
      try {
        if (!navigator.locks) throw new Error("Web Locks unavailable")
        return await navigator.locks.request(
          scope,
          { signal: AbortSignal.timeout(25_000) },
          async () => {
            if (getSessionId() !== session) throw new Error("Session changed")
            return action(session)
          }
        )
      } catch {
        if (getSessionId() === session) setStatus({ kind: "unavailable" })
      } finally {
        operating.current = false
      }
    },
    [buyerId, scope]
  )

  const confirm = useCallback(
    async (attempt: Attempt, session: string, receipt: CheckoutReceipt) => {
      if (getSessionId() !== session) return
      observedKey.current = attempt.key
      try {
        writeAttempt(scope, { ...attempt, phase: "confirmed" })
        window.sessionStorage.removeItem(scope)
        if (
          receipt.status !== "cancelled" &&
          attempt.cart &&
          receipt.item &&
          attempt.cart.id.productId === receipt.item.product_id &&
          attempt.cart.id.variantId === receipt.item.variant_id
        ) {
          await applyOrderToCart(
            receipt.id,
            attempt.cart,
            receipt.item.quantity
          )
        }
      } catch {
        toast.warning(
          "Đơn đã được ghi nhận. Vui lòng kiểm tra lại giỏ hàng trên trình duyệt này."
        )
      }
      if (getSessionId() === session) setStatus({ kind: "complete", receipt })
    },
    [scope]
  )

  const lookup = useCallback(
    async (attempt: Attempt, session: string) => {
      if (attempt.phase === "ready") return false
      const receipt = await getCheckoutReceipt(shop, attempt.key, session)
      if (receipt) {
        await confirm(attempt, session, receipt)
        return true
      }
      if (attempt.phase === "confirmed")
        throw new Error("Confirmed order unavailable")
      return false
    },
    [confirm, shop]
  )

  const inspect = useCallback(
    () =>
      withAttempt(async (session) => {
        setStatus({ kind: "checking" })
        const attempt = readAttempt(scope)
        if (attempt && (await lookup(attempt, session))) return
        const key = attempt?.key ?? null
        if (observedKey.current !== undefined && observedKey.current !== key) {
          setStatus({ kind: "changed" })
          return
        }
        observedKey.current = key
        setStatus(
          attempt?.phase === "sent"
            ? {
                kind: "unconfirmed",
                hasDraft: Boolean(readDraft(scope, attempt.key)),
              }
            : { kind: "ready" }
        )
      }),
    [lookup, scope, withAttempt]
  )

  useEffect(() => {
    if (buyerId) void inspect()
  }, [buyerId, inspect])

  function submit(values?: OrderPayload, cartLineId?: CartLineId) {
    return withAttempt(async (session) => {
      const saved = readAttempt(scope)
      if (saved && (await lookup(saved, session))) return
      if ((saved?.key ?? null) !== observedKey.current) {
        setStatus({ kind: "changed" })
        return
      }

      const draft = saved && readDraft(scope, saved.key)
      const payload = draft || values
      if (!payload) return
      const key = saved?.key ?? crypto.randomUUID()
      const attempt: Attempt = {
        key,
        phase: "sent",
        cart: draft
          ? saved?.cart
          : cartLineId && captureCheckoutCartLine(cartLineId),
      }
      window.sessionStorage.setItem(scope, JSON.stringify({ key, payload }))
      writeAttempt(scope, attempt)
      observedKey.current = key

      const result = await orderProductAction(shop, slug, payload, key, session)
      if (getSessionId() !== session) return
      if (result.data) {
        await confirm(attempt, session, result.data)
      } else if (result.rejected) {
        window.sessionStorage.removeItem(scope)
        setStatus({ kind: "ready" })
      } else {
        setStatus({ kind: "unconfirmed", hasDraft: true })
      }
      return { ...result, payload }
    })
  }

  async function startNew() {
    if (status.kind !== "complete") return
    await withAttempt(async () => {
      const saved = readAttempt(scope)
      if (!saved || saved.key !== observedKey.current) {
        setStatus({ kind: "changed" })
        return
      }
      const key = crypto.randomUUID()
      writeAttempt(scope, { key, phase: "ready" })
      observedKey.current = key
      setFormVersion((value) => value + 1)
      setStatus({ kind: "ready" })
    })
  }

  return {
    status: buyerId ? status : { kind: "ready" as const },
    formVersion,
    inspect,
    submit,
    startNew,
  }
}
