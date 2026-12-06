"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import {
  XIcon,
  MessagesSquareIcon,
  MailIcon,
  MessageCircleIcon,
  SearchIcon,
  ShieldCheckIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Item } from "@/components/ui/item"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Typography } from "@/components/ui/typography"
import { UserAvatar } from "@/components/user-avatar"
import type { ConversationSummary } from "@/types/chat"

function conversationDate(value: string | null) {
  if (!value || !Number.isFinite(Date.parse(value))) return null
  return new Intl.DateTimeFormat("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    day: "2-digit",
    month: "2-digit",
  }).format(new Date(value))
}

export function ChatConversationList({
  conversations,
  selectedConversationId,
  onSelect,
  embedded = false,
}: {
  conversations: ConversationSummary[]
  selectedConversationId?: string
  onSelect: (slug: string) => void
  embedded?: boolean
}) {
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState<"all" | "unread">("all")
  const support = conversations.find((conversation) => conversation.is_support)
  const unreadCount = conversations.filter(
    (conversation) => conversation.unread_count > 0
  ).length
  const filteredConversations = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase("vi")
    return conversations.filter(
      (conversation) =>
        !conversation.is_support &&
        (filter !== "unread" || conversation.unread_count > 0) &&
        (!normalized ||
          `${conversation.counterpart.name} ${conversation.last_message ?? ""}`
            .toLocaleLowerCase("vi")
            .includes(normalized))
    )
  }, [conversations, query, filter])

  const renderConversation = (conversation: ConversationSummary) => {
    const selected = selectedConversationId === conversation.id
    const isSupport = conversation.is_support
    const date = conversationDate(conversation.updated_at)
    return (
      <Item
        key={conversation.id}
        variant="interactive"
        selected={selected}
        render={
          <Link
            href={`/chats/${encodeURIComponent(conversation.slug)}`}
            aria-current={selected ? "page" : undefined}
            onClick={(event) => {
              if (
                event.button !== 0 ||
                event.metaKey ||
                event.ctrlKey ||
                event.shiftKey ||
                event.altKey
              )
                return
              event.preventDefault()
              onSelect(conversation.slug)
            }}
          />
        }
      >
        <div className="relative shrink-0">
          <UserAvatar
            name={isSupport ? "Deal Hay Admin" : conversation.counterpart.name}
            size="lg"
            src={conversation.counterpart.avatar_url}
          />
          {conversation.counterpart.is_online ? (
            <span className="absolute end-0 bottom-0 size-3 rounded-full border-2 border-card bg-success">
              <span className="sr-only">Đang trực tuyến</span>
            </span>
          ) : null}
        </div>
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex min-w-0 items-center gap-1.5">
            <Typography
              as="span"
              variant="product"
              className="min-w-0 truncate"
            >
              {isSupport ? "Deal Hay Admin" : conversation.counterpart.name}
            </Typography>
            {isSupport ? (
              <ShieldCheckIcon
                aria-label="Hỗ trợ chính thức"
                className="size-3.5 shrink-0 text-primary"
              />
            ) : null}
            {date && !isSupport ? (
              <time
                className="ms-auto shrink-0"
                dateTime={conversation.updated_at ?? undefined}
              >
                <Typography as="span" variant="metadata" tone="muted">
                  {date}
                </Typography>
              </time>
            ) : null}
          </div>
          <div className="flex min-w-0 items-center gap-2">
            <Typography
              variant="metadata"
              tone={conversation.unread_count > 0 ? "default" : "muted"}
              className="min-w-0 flex-1 truncate"
            >
              {conversation.last_message?.trim() ||
                (isSupport
                  ? "Bạn cần hỗ trợ? Nhắn tin cho chúng tôi"
                  : "Bắt đầu cuộc trò chuyện")}
            </Typography>
            {conversation.unread_count > 0 ? (
              <Badge
                aria-label={`${conversation.unread_count} chưa đọc`}
                variant="counter"
              >
                {conversation.unread_count > 99
                  ? "99+"
                  : conversation.unread_count}
              </Badge>
            ) : null}
          </div>
        </div>
      </Item>
    )
  }

  return (
    <>
      <div
        className={`shrink-0 space-y-4 px-4 pb-3 ${embedded ? "pt-4" : "pt-safe"}`}
      >
        {!embedded ? (
          <div className="flex items-center gap-2.5 px-1">
            <MessageCircleIcon
              className="size-6 text-primary"
              aria-hidden="true"
            />
            <Typography as="h1" variant="page">
              Tin nhắn
            </Typography>
          </div>
        ) : null}
        <InputGroup variant="search">
          <InputGroupAddon>
            <SearchIcon className="size-4" />
          </InputGroupAddon>
          <InputGroupInput
            aria-label="Tìm cuộc trò chuyện"
            placeholder="Tìm cuộc trò chuyện..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          {query ? (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Xóa tìm kiếm"
              tooltip="Xóa tìm kiếm"
              className="me-1"
              onClick={() => setQuery("")}
            >
              <XIcon aria-hidden="true" />
            </Button>
          ) : null}
        </InputGroup>
        <div
          role="group"
          className="flex items-center gap-1.5"
          aria-label="Lọc cuộc trò chuyện"
        >
          <Button
            startIcon={<MessagesSquareIcon />}
            type="button"
            variant="filter"
            size="sm"
            aria-pressed={filter === "all"}
            onClick={() => setFilter("all")}
          >
            Tất cả
          </Button>
          <Button
            startIcon={<MailIcon />}
            type="button"
            variant="filter"
            size="sm"
            aria-pressed={filter === "unread"}
            onClick={() => setFilter("unread")}
          >
            Chưa đọc{unreadCount ? ` (${unreadCount})` : ""}
          </Button>
        </div>
      </div>
      <ScrollArea className="min-h-0 flex-1">
        <div className="space-y-1 px-2 pb-4">
          <Typography variant="eyebrow" tone="muted" className="px-3 pt-2 pb-1">
            Hỗ trợ Deal Hay
          </Typography>
          {support ? (
            renderConversation(support)
          ) : (
            <Item className="flex-nowrap" aria-disabled="true">
              <UserAvatar name="Deal Hay Admin" size="lg" src={null} />
              <div className="min-w-0">
                <Typography
                  variant="product"
                  className="flex items-center gap-1.5"
                >
                  Deal Hay Admin
                  <ShieldCheckIcon
                    className="size-3.5 text-primary"
                    aria-label="Hỗ trợ chính thức"
                  />
                </Typography>
                <Typography variant="metadata" tone="muted" className="mt-1">
                  Bộ phận hỗ trợ chưa sẵn sàng
                </Typography>
              </div>
            </Item>
          )}
          <Typography variant="eyebrow" tone="muted" className="px-3 pt-5 pb-1">
            {filter === "unread" ? "Tin nhắn chưa đọc" : "Gần đây"}
          </Typography>
          {filteredConversations.map(renderConversation)}
          {filteredConversations.length === 0 ? (
            <div className="px-4 py-8 text-center">
              <Typography variant="product">
                {query
                  ? "Không tìm thấy cuộc trò chuyện khác"
                  : filter === "unread"
                    ? support?.unread_count
                      ? "Không có tin chưa đọc khác"
                      : "Bạn đã đọc hết tin nhắn"
                    : "Chưa có cuộc trò chuyện khác"}
              </Typography>
              <Typography variant="metadata" tone="muted" className="mt-2">
                {query
                  ? "Thử tìm bằng tên cửa hàng hoặc nội dung tin nhắn."
                  : filter === "unread"
                    ? "Tin nhắn mới sẽ xuất hiện tại đây."
                    : "Nhắn tin từ trang sản phẩm để trò chuyện với cửa hàng."}
              </Typography>
            </div>
          ) : null}
        </div>
      </ScrollArea>
    </>
  )
}
