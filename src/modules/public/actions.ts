import { invalidateQueries } from "@/lib/query-cache"

import { ApiError } from "@/api/client"
import { apiFetch } from "@/api/client"
import { getSessionId } from "@/lib/session"
import { startShopChat } from "@/api/chats/browser"
import {
  deleteReview,
  clearShopReaction,
  followShop,
  reactToShop,
  unfollowShop,
  upsertReview,
} from "@/api/catalog/mutations"
import type { ActionState } from "@/types/forms"
import { reviewProductUploadSchema } from "@/modules/public/schemas/reviews"
import {
  orderPayloadSchema,
  type OrderPayload,
} from "@/modules/public/schemas/checkout"

export type CheckoutReceipt = {
  id: string
  order_number: string
  total: number
  status: string
  shipping_fee_confirmed: boolean | null
  customer_name: string
  customer_phone: string
  shipping_address: string
  item: {
    product_id: string
    product_name: string
    variant_id: string | null
    variant_name: string | null
    quantity: number
  } | null
}

export async function getCheckoutReceipt(
  shopUserCode: string,
  key: string,
  session: string
): Promise<CheckoutReceipt | null> {
  const { order } = await apiFetch<{ order: CheckoutReceipt | null }>({
    path: `/shops/${encodeURIComponent(shopUserCode)}/orders/checkout/${key}`,
    headers: { "X-Dealhay-Session": session },
    expectedSession: session,
    signal: AbortSignal.timeout(12_000),
  })
  if (order === undefined || getSessionId() !== session) {
    throw new Error("Chưa thể kiểm tra trạng thái đơn hàng.")
  }
  return order
}

export async function orderProductAction(
  shopUserCode: string,
  productSlug: string,
  values: OrderPayload,
  idempotencyKey: string,
  session: string
): Promise<ActionState & { data?: CheckoutReceipt; rejected?: boolean }> {
  const parsed = orderPayloadSchema.safeParse(values)
  if (!parsed.success)
    return {
      success: false,
      rejected: true,
      message: "Vui lòng kiểm tra thông tin giao hàng.",
      errors: parsed.error.flatten().fieldErrors,
    }
  try {
    const response = await apiFetch<{
      message: string
      order: CheckoutReceipt
    }>({
      method: "POST",
      path: `/shops/${encodeURIComponent(shopUserCode)}/products/${encodeURIComponent(productSlug)}/orders`,
      headers: { "Idempotency-Key": idempotencyKey },
      body: parsed.data,
      expectedSession: session,
      signal: AbortSignal.timeout(20_000),
    })
    invalidateQueries()
    return { success: true, message: response.message, data: response.order }
  } catch (error) {
    return {
      ...normalizeError(error),
      rejected: error instanceof ApiError && error.status === 422,
    }
  }
}

function normalizeError(error: unknown): ActionState {
  if (error instanceof ApiError) {
    return {
      success: false,
      message:
        error.status === 401
          ? "Vui lòng đăng nhập để tiếp tục."
          : error.message,
      errors: error.errors,
    }
  }
  return { success: false, message: "Không thể xử lý yêu cầu." }
}

export async function toggleFollowAction(
  shopUserCode: string,
  isFollowing: boolean
): Promise<void> {
  if (isFollowing) {
    await unfollowShop(shopUserCode)
  } else {
    await followShop(shopUserCode)
  }
  invalidateQueries()
}

export async function reactShopAction(
  shopUserCode: string,
  reaction: "like" | "dislike" | null
): Promise<void> {
  if (reaction === null) {
    await clearShopReaction(shopUserCode)
  } else {
    await reactToShop(shopUserCode, reaction)
  }
  invalidateQueries()
}

export async function startChatAction(
  shopUserCode: string,
  productId?: string,
  variantId?: string
): Promise<ActionState & { data?: { conversationSlug: string } }> {
  try {
    const response = await startShopChat(shopUserCode, {
      client_message_id: crypto.randomUUID(),
      product: productId,
      variant: variantId,
    })

    return {
      success: true,
      message: "Đã mở cuộc trò chuyện với cửa hàng.",
      data: { conversationSlug: response.conversation.slug },
    }
  } catch (error) {
    return normalizeError(error)
  }
}

export async function reviewProductAction(
  shopUserCode: string,
  productSlug: string,
  formData: FormData,
  submittingToken?: string
): Promise<ActionState> {
  if (submittingToken !== undefined && getSessionId() !== submittingToken) {
    return { success: false, message: "Phiên đăng nhập đã thay đổi." }
  }
  const parsed = reviewProductUploadSchema.safeParse({
    reaction: formData.get("reaction"),
    content: formData.get("content"),
    image: formData.get("image") || undefined,
    remove_image: formData.get("remove_image") === "1",
  })

  if (!parsed.success) {
    return {
      success: false,
      message: "Vui lòng kiểm tra lại nội dung đánh giá.",
      errors: parsed.error.flatten().fieldErrors,
    }
  }

  try {
    const payload = new FormData()
    payload.set("reaction", parsed.data.reaction)
    payload.set("content", parsed.data.content)
    payload.set("remove_image", parsed.data.remove_image ? "1" : "0")
    if (parsed.data.image) {
      payload.set("image", parsed.data.image)
    }
    const response = await upsertReview(
      shopUserCode,
      productSlug,
      payload,
      submittingToken
    )
    if (submittingToken === undefined || getSessionId() === submittingToken) {
      invalidateQueries()
    }
    return { success: true, message: response.message }
  } catch (error) {
    return normalizeError(error)
  }
}

export async function deleteReviewAction(
  shopUserCode: string,
  productSlug: string
): Promise<void> {
  await deleteReview(shopUserCode, productSlug)
  invalidateQueries()
}
