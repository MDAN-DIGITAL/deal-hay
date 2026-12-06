"use client"

import { ReplyIcon, XIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { MessageQuote } from "@/components/ui/message"
import { Typography } from "@/components/ui/typography"
import type { ChatReply } from "@/types/chat"

export function chatReplySummary(reply: ChatReply) {
  const parts: string[] = []
  if (reply.body.trim()) parts.push(reply.body.trim())
  if (reply.attachment) {
    const label =
      reply.attachment.type === "image"
        ? "Ảnh"
        : reply.attachment.type === "video"
          ? "Video"
          : "Tệp"
    parts.push(`${label}: ${reply.attachment.name}`)
  }
  if (reply.product) parts.push(`Sản phẩm: ${reply.product.name}`)
  return parts.join(" · ") || "Tin nhắn"
}

export function ChatReplyPreview({
  reply,
  onCancel,
  onJump,
  className,
  variant = "draft",
  outgoing = false,
}: {
  reply: ChatReply
  onCancel?: () => void
  onJump?: () => void
  className?: string
  variant?: "draft" | "message"
  outgoing?: boolean
}) {
  const content = (
    <>
      <Typography
        as="span"
        variant="metadata"
        tone={variant === "draft" ? "primary" : "default"}
        className="flex items-center gap-1"
      >
        {variant === "draft" ? (
          <ReplyIcon aria-hidden="true" className="size-3.5 shrink-0" />
        ) : null}
        <span className="truncate">
          {variant === "draft" ? "Đang trả lời " : ""}
          {reply.sender.name}
        </span>
      </Typography>
      <Typography
        as="span"
        variant="metadata"
        tone={variant === "message" && outgoing ? "default" : "muted"}
        clamp={2}
        className="wrap-anywhere"
      >
        {chatReplySummary(reply)}
      </Typography>
    </>
  )

  return (
    <MessageQuote
      variant={
        variant === "draft" ? "draft" : outgoing ? "outgoing" : "incoming"
      }
      className={className}
    >
      {onJump ? (
        <Button
          variant="quote"
          size="wrap"
          aria-label={`Xem tin nhắn của ${reply.sender.name}`}
          className="min-w-0 flex-1"
          type="button"
          onClick={onJump}
        >
          {content}
        </Button>
      ) : (
        <div className="flex min-w-0 flex-1 flex-col gap-1" role="status">
          {content}
        </div>
      )}
      {onCancel ? (
        <Button
          aria-label="Hủy trả lời"
          tooltip="Hủy trả lời"
          className="-mt-1 -mr-1 shrink-0"
          size="icon-sm"
          type="button"
          variant="ghost"
          onClick={onCancel}
        >
          <XIcon />
        </Button>
      ) : null}
    </MessageQuote>
  )
}
