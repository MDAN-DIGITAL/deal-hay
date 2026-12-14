"use client"

import { useEffect, useRef, useState, useTransition } from "react"
import Link from "next/link"
import {
  ArrowRightIcon,
  CheckCircle2Icon,
  LoaderCircleIcon,
  MessageCircleIcon,
  TruckIcon,
} from "lucide-react"
import { toast } from "sonner"

import { ChatPageLink } from "@/components/chat-page-link"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button, buttonVariants } from "@/components/ui/button"
import { Surface } from "@/components/ui/surface"
import { Typography } from "@/components/ui/typography"
import { formatCurrency } from "@/lib/format"
import { getSessionId } from "@/lib/session"
import { cartHref } from "@/modules/cart/lib/cart"
import { reserveChatPage } from "@/modules/chats/lib/chat-navigation"
import { startChatAction, type CheckoutReceipt } from "@/modules/public/actions"
import type { CheckoutShop } from "@/types/catalog"

export function OrderConfirmation({
  receipt,
  shopCode,
  shop,
  fromCart,
  canStartNew,
  startNew,
}: {
  receipt: CheckoutReceipt
  shopCode: string
  shop?: CheckoutShop
  fromCart: boolean
  canStartNew: boolean
  startNew: () => Promise<void>
}) {
  const [chatHref, setChatHref] = useState<string | null>(null)
  const [chatPending, startChatTransition] = useTransition()
  const [starting, startTransition] = useTransition()
  const heading = useRef<HTMLHeadingElement>(null)
  const cancelled = receipt.status === "cancelled"
  const { item } = receipt

  useEffect(() => {
    heading.current?.focus({ preventScroll: true })
  }, [])

  function openChat() {
    if (!item) return
    const account = getSessionId()
    const page = reserveChatPage()
    startChatTransition(async () => {
      try {
        const result = await startChatAction(
          shopCode,
          item.product_id,
          item.variant_id ?? undefined
        )
        if (getSessionId() !== account) {
          page?.close()
          return
        }
        if (!result.success || !result.data) throw new Error(result.message)
        const href = `/chats/${encodeURIComponent(result.data.conversationSlug)}`
        if (!page?.navigate(href)) setChatHref(href)
      } catch (error) {
        page?.close()
        toast.error(
          error instanceof Error
            ? error.message
            : "Không thể mở cuộc trò chuyện với cửa hàng."
        )
      }
    })
  }

  return (
    <section
      className="mx-auto max-w-2xl space-y-6 py-6 sm:py-10"
      aria-labelledby="order-success-title"
    >
      <div className="space-y-3">
        <Typography
          as="h1"
          variant="page"
          id="order-success-title"
          ref={heading}
          tabIndex={-1}
        >
          {cancelled ? "Đơn hàng đã huỷ" : "Đặt hàng thành công"}
        </Typography>
        <Alert variant={cancelled ? "info" : "success"} role="status">
          <CheckCircle2Icon aria-hidden="true" />
          <AlertDescription>
            {cancelled
              ? "Hệ thống đã ghi nhận việc huỷ đơn này."
              : shop
                ? `Đơn hàng của bạn đã được gửi đến ${shop.name}.`
                : "Cửa hàng đã nhận được đơn hàng của bạn."}
          </AlertDescription>
        </Alert>
      </div>
      <Surface padding="lg" className="space-y-5">
        <dl className="space-y-4">
          <div className="flex flex-wrap justify-between gap-2">
            <dt className="text-muted-foreground">Mã đơn hàng</dt>
            <dd className="font-semibold break-all">{receipt.order_number}</dd>
          </div>
          <div className="flex flex-wrap justify-between gap-2 border-t pt-4">
            <dt>
              {receipt.shipping_fee_confirmed === false
                ? "Tiền hàng sau giảm"
                : "Tổng tiền trên đơn"}
            </dt>
            <Typography as="dd" variant="price">
              {formatCurrency(receipt.total)}
            </Typography>
          </div>
        </dl>
        {!cancelled && receipt.shipping_fee_confirmed === false ? (
          <Alert variant="info" role="status">
            <TruckIcon aria-hidden="true" />
            <AlertDescription>
              Phí vận chuyển đang chờ xác nhận từ cửa hàng.
            </AlertDescription>
          </Alert>
        ) : null}
        <div className="space-y-1 border-t pt-4 text-sm">
          <p className="font-medium">
            {receipt.customer_name} · {receipt.customer_phone}
          </p>
          <p className="text-muted-foreground">{receipt.shipping_address}</p>
          {item ? (
            <p className="pt-2">
              {item.product_name}
              {item.variant_name ? ` · ${item.variant_name}` : ""}
              {` · Số lượng: ${item.quantity}`}
            </p>
          ) : null}
        </div>
        {chatHref ? (
          <ChatPageLink
            href={chatHref}
            className={buttonVariants({
              variant: "outline",
              size: "lg",
              className: "w-full",
            })}
          >
            <MessageCircleIcon /> Mở tin nhắn trong tab mới
          </ChatPageLink>
        ) : item && shop?.viewer.can_interact ? (
          <Button
            className="w-full"
            size="lg"
            variant="outline"
            disabled={chatPending}
            onClick={openChat}
          >
            {chatPending ? (
              <LoaderCircleIcon className="animate-spin" />
            ) : (
              <MessageCircleIcon />
            )}
            {chatPending
              ? "Đang mở cuộc trò chuyện..."
              : "Nhắn với shop về đơn hàng"}
          </Button>
        ) : null}
      </Surface>
      <div className="flex flex-wrap justify-center gap-2">
        {canStartNew ? (
          <Button
            variant="outline"
            disabled={starting}
            onClick={() => startTransition(startNew)}
          >
            Đặt đơn mới
          </Button>
        ) : null}
        <Button
          variant="link"
          nativeButton={false}
          render={
            <Link
              href={
                fromCart ? cartHref : `/shops/${encodeURIComponent(shopCode)}`
              }
            />
          }
        >
          {fromCart ? "Về giỏ hàng" : "Tiếp tục mua sắm"}
          <ArrowRightIcon aria-hidden="true" />
        </Button>
      </div>
    </section>
  )
}
