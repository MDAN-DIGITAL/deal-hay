"use client"

import { useSyncExternalStore } from "react"

import type { CheckoutProductResponse } from "@/api/catalog/types"
import {
  cartAvailability,
  cartLineKey,
  productVariantLabel,
  readCartLines,
  type CartLine,
  type CartLineId,
} from "./cart"

const storageKey = "dealhay:cart:v1"
const cartChanged = "dealhay:cart-changed"
type Cart = {
  lines: readonly CartLine[]
  appliedOrders: readonly string[]
}
const emptyCart: Cart = { lines: [], appliedOrders: [] }
let cachedRaw: string | null = null
let cachedCart: Cart = emptyCart

function readCart(): Cart {
  const raw = window.localStorage.getItem(storageKey)
  if (cachedRaw !== raw) {
    try {
      const value = JSON.parse(raw ?? "null")
      cachedCart = {
        lines: readCartLines(Array.isArray(value) ? value : value?.lines),
        appliedOrders: Array.isArray(value?.appliedOrders)
          ? value.appliedOrders
          : [],
      }
    } catch {
      cachedCart = emptyCart
    }
    cachedRaw = raw
  }
  return cachedCart
}

function linesSnapshot(): readonly CartLine[] {
  try {
    return readCart().lines
  } catch {
    return cachedCart.lines
  }
}

function subscribe(listener: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === storageKey || event.key === null) listener()
  }
  window.addEventListener("storage", onStorage)
  window.addEventListener(cartChanged, listener)
  return () => {
    window.removeEventListener("storage", onStorage)
    window.removeEventListener(cartChanged, listener)
  }
}

export function useCart() {
  return useSyncExternalStore(subscribe, linesSnapshot, () => emptyCart.lines)
}

async function mutateCart(update: (cart: Cart) => Cart) {
  const commit = () => {
    const current = readCart()
    const next = update(current)
    if (current === next) return
    const raw = JSON.stringify(next)
    try {
      window.localStorage.setItem(storageKey, raw)
    } catch {
      throw new Error("Trình duyệt chưa cho phép lưu giỏ hàng.")
    }
    cachedCart = next
    cachedRaw = raw
    window.dispatchEvent(new Event(cartChanged))
  }
  if (navigator.locks) await navigator.locks.request(storageKey, commit)
  else commit()
}

export function addCartItem(
  { product, shop }: CheckoutProductResponse,
  variantId: string | null,
  expectedProductId: string
) {
  return mutateCart((cart) => {
    const { lines } = cart
    if (product.id !== expectedProductId)
      throw new Error("Sản phẩm đã thay đổi. Vui lòng tải lại trang.")

    const stock = cartAvailability(product, variantId, lines)
    if (!stock) throw new Error("Phân loại đã chọn không còn bán.")
    if (stock.stock <= 0) throw new Error("Sản phẩm vừa hết hàng.")
    if (stock.remaining <= 0)
      throw new Error(
        `Kho còn ${stock.stock} sản phẩm. Giỏ hàng đã đạt số lượng có thể mua.`
      )

    const key = cartLineKey({ productId: product.id, variantId })
    const existing = lines.find((line) => cartLineKey(line) === key)
    const line: CartLine = {
      generation: existing ? existing.generation : crypto.randomUUID?.(),
      productId: product.id,
      productSlug: product.slug,
      productName: product.name,
      shopCode: shop.code,
      shopName: shop.name,
      variantId,
      variantLabel: stock.variant ? productVariantLabel(stock.variant) : "",
      quantity: (existing?.quantity ?? 0) + 1,
    }

    const next = existing
      ? lines.map((item) => (item === existing ? line : item))
      : [...lines, line]
    return { ...cart, lines: next }
  })
}

export function removeCartItem(id: CartLineId, quantity?: number) {
  return mutateCart((cart) => {
    const lines = subtractCartQuantity(cart.lines, id, quantity)
    return lines === cart.lines ? cart : { ...cart, lines }
  })
}

function subtractCartQuantity(
  lines: readonly CartLine[],
  id: CartLineId,
  quantity?: number
) {
  const key = cartLineKey(id)
  const existing = lines.find((line) => cartLineKey(line) === key)
  if (!existing) return lines
  if (quantity === undefined || quantity >= existing.quantity)
    return lines.filter((line) => line !== existing)
  return lines.map((line) =>
    line === existing ? { ...line, quantity: line.quantity - quantity } : line
  )
}

export type CheckoutCartLine = {
  id: CartLineId
  quantity: number
  generation?: string
}

export function captureCheckoutCartLine(
  id: CartLineId
): CheckoutCartLine | undefined {
  const line = readCart().lines.find(
    (line) => cartLineKey(line) === cartLineKey(id)
  )
  return line && { id, quantity: line.quantity, generation: line.generation }
}

export async function applyOrderToCart(
  orderId: string,
  snapshot: CheckoutCartLine,
  quantity: number
) {
  await mutateCart((cart) => {
    if (cart.appliedOrders.includes(orderId)) return cart
    const line = cart.lines.find(
      (line) => cartLineKey(line) === cartLineKey(snapshot.id)
    )
    const sameLine =
      line?.quantity === snapshot.quantity &&
      line.generation === snapshot.generation
    return {
      lines: sameLine
        ? subtractCartQuantity(cart.lines, snapshot.id, quantity)
        : cart.lines,
      appliedOrders: [...cart.appliedOrders, orderId],
    }
  })
}
