"use client"

import Link from "next/link"
import { useCallback, useEffect, useRef, useState, useTransition } from "react"
import type { ConnectionStatus } from "@/lib/realtime-client"
import {
  ArrowLeftIcon,
  CheckCheckIcon,
  HouseIcon,
  LoaderCircleIcon,
  MessageCircleIcon,
  MoreHorizontalIcon,
  RefreshCwIcon,
  ShieldCheckIcon,
  WifiIcon,
  WifiOffIcon,
} from "lucide-react"
import { toast } from "sonner"

import type {
  ChatHistoryResponse,
  ChatMessagesReadEvent,
} from "@/api/chats/types"
import { EmptyState } from "@/components/layout/empty-state"
import { NotificationSoundToggle } from "@/components/layout/notification-sound-toggle"
import { useRealtime } from "@/components/realtime-provider"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Typography } from "@/components/ui/typography"
import { UserAvatar } from "@/components/user-avatar"
import { cn } from "@/lib/utils"
import {
  heartbeatPresenceAction,
  markConversationReadAction,
  synchronizeChatsAction,
} from "@/modules/chats/actions"
import { ChatAttachmentProvider } from "@/modules/chats/components/chat-image-attachment"
import { ChatComposer } from "@/modules/chats/components/chat-composer"
import { ChatConversationList } from "@/modules/chats/components/chat-conversation-list"
import { ChatMessageList } from "@/modules/chats/components/chat-message-list"
import type { ChatScrollPosition } from "@/modules/chats/lib/chat-scroll"
import {
  CHAT_NAVIGATION_EVENT,
  navigateToChat,
  parseChatNavigationTarget,
  resolveChatNavigationTarget,
  type ChatNavigationTarget,
} from "@/modules/chats/lib/chat-navigation"
import { useChatRealtime } from "@/modules/chats/hooks/use-chat-realtime"
import {
  createChatState,
  receiveChatHistory,
  markChatConversationRead,
  receiveChatMessage,
  receiveReadReceipt,
  reconcileChatState,
  selectChatConversation,
} from "@/modules/chats/lib/chat-state"
import type {
  ChatMessage,
  ChatReply,
  ConversationSummary,
  SelectedConversation,
} from "@/types/chat"

function RealtimeStatusBadge({ status }: { status: ConnectionStatus }) {
  if (status === "connected") {
    return (
      <Badge variant="success">
        <WifiIcon aria-hidden="true" /> Đã kết nối
      </Badge>
    )
  }
  if (status === "connecting" || status === "reconnecting") {
    return (
      <Badge variant="secondary">
        <LoaderCircleIcon
          aria-hidden="true"
          className="motion-safe:animate-spin"
        />{" "}
        Đang kết nối
      </Badge>
    )
  }
  return (
    <Badge variant="destructive">
      <WifiOffIcon aria-hidden="true" /> Mất kết nối
    </Badge>
  )
}

export function ChatsPageClient({
  conversations,
  selectedConversation,
  currentUserId,
  conversationSnapshots = [],
  admins = [],
  embedded = false,
  active = true,
  onConversationChange,
}: {
  conversations: ConversationSummary[]
  selectedConversation: SelectedConversation | null
  currentUserId: string
  conversationSnapshots?: SelectedConversation[]
  admins?: { id: string; name: string }[]
  embedded?: boolean
  active?: boolean
  onConversationChange?: (slug?: string) => void
}) {
  const frameRef = useRef<HTMLDivElement>(null)
  const [state, setState] = useState(() =>
    createChatState(
      {
        conversations,
        selectedConversation,
        conversationSnapshots,
        admins,
      },
      currentUserId
    )
  )
  const scrollPositions = useRef(new Map<string, ChatScrollPosition>())
  const getScrollPosition = useCallback(
    (slug: string) => scrollPositions.current.get(slug),
    []
  )
  const saveScrollPosition = useCallback(
    (slug: string, position: ChatScrollPosition) => {
      scrollPositions.current.set(slug, position)
    },
    []
  )
  const [openedConversationSlugs, setOpenedConversationSlugs] = useState(
    () => new Set(selectedConversation ? [selectedConversation.slug] : [])
  )
  const [navigation, setNavigation] = useState<{
    target: ChatNavigationTarget | null
    requestId: number
  }>({ target: null, requestId: 0 })
  useEffect(() => {
    if (embedded) return
    const restoreSelection = () => {
      const target = parseChatNavigationTarget(
        window.location.pathname,
        window.location.search
      )
      setNavigation((current) => ({ target, requestId: current.requestId + 1 }))
    }
    restoreSelection()
    window.addEventListener("popstate", restoreSelection)
    window.addEventListener(CHAT_NAVIGATION_EVENT, restoreSelection)
    return () => {
      window.removeEventListener("popstate", restoreSelection)
      window.removeEventListener(CHAT_NAVIGATION_EVENT, restoreSelection)
    }
  }, [embedded])

  useEffect(() => {
    if (!navigation.target) return
    const conversation = resolveChatNavigationTarget(
      state.conversationCache,
      navigation.target
    )
    if (
      conversation?.id === state.selectedConversation?.id &&
      (!conversation || openedConversationSlugs.has(conversation.slug))
    )
      return
    const frame = window.requestAnimationFrame(() => {
      setState((current) => selectChatConversation(current, conversation?.slug))
      if (conversation)
        setOpenedConversationSlugs((current) =>
          current.has(conversation.slug)
            ? current
            : new Set([...current, conversation.slug])
        )
    })
    return () => window.cancelAnimationFrame(frame)
  }, [
    navigation,
    openedConversationSlugs,
    state.conversationCache,
    state.selectedConversation?.id,
  ])

  const selectConversation = useCallback(
    (slug?: string) => {
      setState((current) => selectChatConversation(current, slug))
      if (slug)
        setOpenedConversationSlugs((current) => new Set([...current, slug]))
      if (!embedded)
        navigateToChat(
          slug ? `/chats/${encodeURIComponent(slug)}` : "/chats",
          () => {}
        )
    },
    [embedded]
  )

  const conversationItems = state.conversations
  const activeConversation = state.selectedConversation
  useEffect(() => {
    onConversationChange?.(activeConversation?.slug)
  }, [activeConversation?.slug, onConversationChange])
  const [, startReadTransition] = useTransition()
  const [synchronizationFailed, setSynchronizationFailed] = useState(false)
  const [replyDrafts, setReplyDrafts] = useState<Record<string, ChatReply>>({})
  const { synchronizeUnreadCounts, heartbeatIntervalSeconds } = useRealtime()
  const mounted = useRef(true)
  const synchronization = useRef<Promise<void> | null>(null)
  const synchronizeAgain = useRef(false)
  const conversationRevisions = useRef(new Map<string, number>())
  const messageRevisions = useRef(new Map<string, number>())
  const conversationId = activeConversation?.id
  const conversationSlug = activeConversation?.slug
  const markAsReadRef = useRef<() => void>(() => {})
  const reading = useRef(new Set<string>())
  const requestedNavigation = useRef(0)

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  const synchronize = useCallback(() => {
    synchronizeAgain.current = true
    if (synchronization.current) return
    synchronization.current = (async () => {
      while (synchronizeAgain.current && mounted.current) {
        synchronizeAgain.current = false
        const revisions = new Map(conversationRevisions.current)
        const snapshot = await synchronizeChatsAction()
        if (!mounted.current) return
        if (!snapshot) {
          setSynchronizationFailed(true)
          return
        }
        setSynchronizationFailed(false)
        const changed = new Set(
          [...conversationRevisions.current]
            .filter(([id, revision]) => revisions.get(id) !== revision)
            .map(([id]) => id)
        )
        setState((current) => reconcileChatState(current, snapshot, changed))
        if (
          snapshot.selectedConversation?.unread_count &&
          document.visibilityState === "visible" &&
          document.hasFocus()
        ) {
          markAsReadRef.current()
        }
        await synchronizeUnreadCounts("messages")
      }
    })().finally(() => {
      synchronization.current = null
    })
  }, [synchronizeUnreadCounts])

  useEffect(() => {
    const target = navigation.target
    if (!target?.conversationId && !target?.conversationSlug) return
    const conversation = resolveChatNavigationTarget(
      state.conversationCache,
      target
    )
    if (
      conversation &&
      (!target.messageId ||
        conversation.messages.some(({ id }) => id === target.messageId))
    )
      return
    if (requestedNavigation.current === navigation.requestId) return
    requestedNavigation.current = navigation.requestId
    synchronize()
  }, [navigation, state.conversationCache, synchronize])

  const markAsRead = useCallback(
    (showConfirmation = false) => {
      if (
        !active ||
        !conversationId ||
        !conversationSlug ||
        reading.current.has(conversationId)
      )
        return
      reading.current.add(conversationId)
      const revision = messageRevisions.current.get(conversationId)
      startReadTransition(async () => {
        const result = await markConversationReadAction(conversationSlug)
        reading.current.delete(conversationId)
        if (!mounted.current) return
        if (!result.success) {
          if (showConfirmation) toast.error(result.message)
          return
        }
        if (revision === messageRevisions.current.get(conversationId)) {
          conversationRevisions.current.set(
            conversationId,
            (conversationRevisions.current.get(conversationId) ?? 0) + 1
          )
          setState((current) =>
            markChatConversationRead(
              current,
              conversationId,
              currentUserId,
              new Date().toISOString()
            )
          )
        } else {
          synchronize()
        }
        await synchronizeUnreadCounts("messages")
        if (showConfirmation) toast.success(result.message)
      })
    },
    [
      active,
      conversationId,
      conversationSlug,
      currentUserId,
      synchronize,
      synchronizeUnreadCounts,
    ]
  )

  useEffect(() => {
    markAsReadRef.current = () => markAsRead()
  }, [markAsRead])

  const handleIncomingMessage = useCallback(
    (message: ChatMessage) => {
      messageRevisions.current.set(
        message.conversation_id,
        (messageRevisions.current.get(message.conversation_id) ?? 0) + 1
      )
      const revisions = conversationRevisions.current
      revisions.set(
        message.conversation_id,
        (revisions.get(message.conversation_id) ?? 0) + 1
      )
      setState((current) => receiveChatMessage(current, message, currentUserId))
      if (!conversationItems.some(({ id }) => id === message.conversation_id))
        synchronize()
      if (
        activeConversation?.id === message.conversation_id &&
        document.visibilityState === "visible" &&
        document.hasFocus()
      ) {
        markAsRead()
      }
    },
    [
      activeConversation?.id,
      conversationItems,
      currentUserId,
      markAsRead,
      synchronize,
    ]
  )

  const handleMessagesRead = useCallback(
    (event: ChatMessagesReadEvent) => {
      const revisions = conversationRevisions.current
      revisions.set(
        event.conversation_id,
        (revisions.get(event.conversation_id) ?? 0) + 1
      )
      setState((current) => receiveReadReceipt(current, event, currentUserId))
      if (event.reader_id === currentUserId)
        void synchronizeUnreadCounts("messages")
    },
    [currentUserId, synchronizeUnreadCounts]
  )

  const handlePresenceChange = useCallback((isOnline: boolean) => {
    setState((current) => {
      const selected = current.selectedConversation
      if (!selected || selected.counterpart.is_online === isOnline)
        return current
      return {
        ...current,
        selectedConversation: {
          ...selected,
          counterpart: { ...selected.counterpart, is_online: isOnline },
        },
        conversationCache: new Map([
          ...current.conversationCache,
          [
            selected.id,
            {
              ...selected,
              counterpart: { ...selected.counterpart, is_online: isOnline },
            },
          ],
        ]),
        conversations: current.conversations.map((conversation) =>
          conversation.id === selected.id
            ? {
                ...conversation,
                counterpart: {
                  ...conversation.counterpart,
                  is_online: isOnline,
                },
              }
            : conversation
        ),
      }
    })
  }, [])

  const { status, reconnect } = useChatRealtime({
    currentUserId,
    selectedConversationId: active ? activeConversation?.id : undefined,
    counterpartId: active ? activeConversation?.counterpart.id : undefined,
    onMessage: handleIncomingMessage,
    onMessagesRead: handleMessagesRead,
    onPresenceChange: handlePresenceChange,
    onReconnect: synchronize,
  })

  const handleSent = useCallback(
    (message: ChatMessage) => {
      messageRevisions.current.set(
        message.conversation_id,
        (messageRevisions.current.get(message.conversation_id) ?? 0) + 1
      )
      const revisions = conversationRevisions.current
      revisions.set(
        message.conversation_id,
        (revisions.get(message.conversation_id) ?? 0) + 1
      )
      setState((current) => receiveChatMessage(current, message, currentUserId))
    },
    [currentUserId]
  )

  const handleReply = useCallback(
    (message: ChatMessage) => {
      if (message.conversation_id !== conversationId) return
      setReplyDrafts((current) => ({
        ...current,
        [message.conversation_id]: {
          id: message.id,
          body: message.body,
          sender: message.sender,
          attachment: message.attachment
            ? {
                type: message.attachment.type,
                name: message.attachment.name,
              }
            : null,
          product: message.product ? { name: message.product.name } : null,
        },
      }))
    },
    [conversationId]
  )

  const handleOlderMessages = useCallback(
    (id: string, history: ChatHistoryResponse) => {
      setState((current) => receiveChatHistory(current, id, history))
    },
    []
  )

  useEffect(() => {
    const pulse = () => {
      if (document.visibilityState === "visible")
        void heartbeatPresenceAction(
          active ? activeConversation?.id : undefined
        )
    }
    pulse()
    const interval = window.setInterval(pulse, heartbeatIntervalSeconds * 1000)
    document.addEventListener("visibilitychange", pulse)
    return () => {
      window.clearInterval(interval)
      document.removeEventListener("visibilitychange", pulse)
    }
  }, [active, activeConversation?.id, heartbeatIntervalSeconds])

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (
        document.visibilityState === "visible" &&
        document.hasFocus() &&
        activeConversation?.unread_count
      )
        markAsRead()
    }
    const timer = window.setTimeout(handleVisibilityChange, 300)
    document.addEventListener("visibilitychange", handleVisibilityChange)
    window.addEventListener("focus", handleVisibilityChange)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener("visibilitychange", handleVisibilityChange)
      window.removeEventListener("focus", handleVisibilityChange)
    }
  }, [activeConversation?.unread_count, markAsRead])

  useEffect(() => {
    if (embedded) return
    const root = document.documentElement
    const body = document.body
    const rootWasLocked = root.classList.contains("overflow-hidden")
    const bodyWasLocked = body.classList.contains("overflow-hidden")

    root.classList.add("overflow-hidden")
    body.classList.add("overflow-hidden")

    return () => {
      if (!rootWasLocked) root.classList.remove("overflow-hidden")
      if (!bodyWasLocked) body.classList.remove("overflow-hidden")
    }
  }, [embedded])

  useEffect(() => {
    if (embedded) return
    const frame = frameRef.current
    const viewport = window.visualViewport
    if (!frame || !viewport) return
    const resize = () => {
      const top = Math.max(0, viewport.offsetTop)
      frame.style.top = `${top}px`
      frame.style.height = `${Math.max(0, viewport.height + viewport.offsetTop - top)}px`
    }
    resize()
    viewport.addEventListener("resize", resize)
    viewport.addEventListener("scroll", resize)
    return () => {
      viewport.removeEventListener("resize", resize)
      viewport.removeEventListener("scroll", resize)
      frame.style.removeProperty("top")
      frame.style.removeProperty("height")
    }
  }, [embedded])

  return (
    <ChatAttachmentProvider messages={state.knownMessages.values()}>
      <div
        ref={frameRef}
        data-chat-layout={embedded ? "embedded" : "page"}
        className={cn(
          "flex min-h-0 min-w-0 overflow-hidden bg-background",
          embedded ? "h-full" : "fixed inset-x-0 top-0 z-40 h-dvh"
        )}
      >
        <div className="flex h-full min-h-0 w-full overflow-hidden">
          <aside
            aria-label="Cuộc trò chuyện"
            className={cn(
              "min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-card",
              activeConversation
                ? embedded
                  ? "hidden"
                  : "hidden md:flex"
                : "flex",
              !embedded && "md:w-80 md:flex-none md:border-e md:border-border"
            )}
          >
            <ChatConversationList
              conversations={conversationItems}
              selectedConversationId={activeConversation?.id}
              onSelect={selectConversation}
              embedded={embedded}
            />
            {!embedded ? (
              <div className="flex shrink-0 items-center justify-between gap-2 border-t border-border px-4 pt-3 pb-safe">
                <Link
                  href="/"
                  className={buttonVariants({ variant: "ghost", size: "sm" })}
                >
                  <HouseIcon aria-hidden="true" /> Về DealHay
                </Link>
                <NotificationSoundToggle />
              </div>
            ) : null}
          </aside>

          <section
            aria-label="Nội dung cuộc trò chuyện"
            className={cn(
              "min-h-0 min-w-0 flex-1 flex-col overflow-hidden",
              activeConversation
                ? "flex"
                : embedded
                  ? "hidden"
                  : "hidden md:flex"
            )}
          >
            {activeConversation ? (
              <>
                <div
                  className={cn(
                    "flex shrink-0 items-center justify-between gap-3 border-b border-border bg-card px-3 pb-3 md:px-6",
                    embedded ? "pt-3" : "pt-safe md:pt-3"
                  )}
                >
                  <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                    <Link
                      href="/chats"
                      onClick={(event) => {
                        event.preventDefault()
                        selectConversation()
                      }}
                      className={buttonVariants({
                        className: embedded ? undefined : "md:hidden",
                        size: "icon-lg",
                        variant: "ghost",
                      })}
                    >
                      <ArrowLeftIcon />
                      <span className="sr-only">Quay lại danh sách</span>
                    </Link>
                    <UserAvatar
                      name={activeConversation.counterpart.name}
                      size="lg"
                      src={activeConversation.counterpart.avatar_url}
                    />
                    <div className="min-w-0">
                      <Typography
                        as="h2"
                        variant="store"
                        className="flex min-w-0 items-center gap-1.5"
                      >
                        <span className="truncate">
                          {activeConversation.counterpart.name}
                        </span>
                        {activeConversation.is_support ? (
                          <ShieldCheckIcon
                            className="size-3.5 shrink-0 text-primary"
                            aria-label="Hỗ trợ chính thức"
                          />
                        ) : null}
                      </Typography>
                      <Typography
                        variant="metadata"
                        tone="muted"
                        className="truncate"
                      >
                        {activeConversation.is_support
                          ? activeConversation.counterpart.is_online
                            ? "Đội ngũ hỗ trợ đang trực tuyến"
                            : "Đội ngũ hỗ trợ khách hàng"
                          : activeConversation.counterpart.is_online
                            ? "Đang hoạt động"
                            : "Không trực tuyến"}
                        {!activeConversation.is_support &&
                        activeConversation.participants?.some(
                          (person) => person.is_admin
                        )
                          ? ` · Admin: ${activeConversation.participants
                              .filter((person) => person.is_admin)
                              .map((person) => person.name)
                              .join(", ")}`
                          : ""}
                      </Typography>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <div className="hidden sm:block">
                      <RealtimeStatusBadge status={status} />
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        render={
                          <Button
                            aria-label="Tùy chọn cuộc trò chuyện"
                            tooltip="Tùy chọn cuộc trò chuyện"
                            title="Tùy chọn cuộc trò chuyện"
                            size="icon-lg"
                            variant="ghost"
                          />
                        }
                      >
                        <MoreHorizontalIcon />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="min-w-56">
                        <DropdownMenuItem onClick={() => markAsRead(true)}>
                          <CheckCheckIcon /> Đánh dấu đã đọc
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={synchronize}>
                          <RefreshCwIcon /> Đồng bộ tin nhắn
                        </DropdownMenuItem>
                        {status === "failed" || status === "disconnected" ? (
                          <DropdownMenuItem onClick={reconnect}>
                            <WifiIcon /> Kết nối lại
                          </DropdownMenuItem>
                        ) : null}
                        <DropdownMenuItem render={<Link href="/" />}>
                          <HouseIcon /> Về trang chủ
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
                {status !== "connected" || synchronizationFailed ? (
                  <div
                    role="status"
                    className="flex shrink-0 items-center justify-center gap-3 border-b bg-card/70 px-4 py-2 text-xs text-muted-foreground"
                  >
                    <RealtimeStatusBadge status={status} />
                    <Button
                      startIcon={<RefreshCwIcon />}
                      type="button"
                      variant="link"
                      size="sm"
                      onClick={status === "connected" ? synchronize : reconnect}
                    >
                      {status === "connected"
                        ? "Đồng bộ lại"
                        : "Thử kết nối lại"}
                    </Button>
                  </div>
                ) : null}

                <ChatMessageList
                  key={`messages-${activeConversation.id}`}
                  conversationSlug={activeConversation.slug}
                  currentUserId={currentUserId}
                  focusMessage={
                    navigation.target?.messageId
                      ? {
                          id: navigation.target.messageId,
                          requestId: navigation.requestId,
                        }
                      : undefined
                  }
                  getScrollPosition={getScrollPosition}
                  onScrollPositionChange={saveScrollPosition}
                  messages={activeConversation.messages}
                  pagination={activeConversation.messages_pagination}
                  onOlderMessages={(history) =>
                    handleOlderMessages(activeConversation.id, history)
                  }
                  onReply={handleReply}
                />
              </>
            ) : (
              <div className="mx-auto grid w-full max-w-lg flex-1 place-items-center p-6">
                <EmptyState
                  title="Cuộc trò chuyện của bạn"
                  description="Chọn một cuộc trò chuyện để nhắn tin với cửa hàng hoặc nhận hỗ trợ từ DealHay."
                  icon={<MessageCircleIcon aria-hidden="true" />}
                  action={
                    status !== "connected" ? (
                      <RealtimeStatusBadge status={status} />
                    ) : undefined
                  }
                />
              </div>
            )}
            {[...openedConversationSlugs].map((slug) => {
              const conversation = [...state.conversationCache.values()].find(
                (item) => item.slug === slug
              )
              if (!conversation) return null
              const id = conversation.id
              return (
                <div
                  key={`${currentUserId}:${id}`}
                  hidden={activeConversation?.id !== id}
                  className="shrink-0"
                >
                  <ChatComposer
                    admins={state.admins ?? admins}
                    confirmedClientMessageIds={conversation.messages.flatMap(
                      (message) =>
                        message.client_message_id
                          ? [message.client_message_id]
                          : []
                    )}
                    conversationSlug={conversation.slug}
                    replyTo={replyDrafts[id] ?? null}
                    onCancelReply={() =>
                      setReplyDrafts((current) => {
                        const next = { ...current }
                        delete next[id]
                        return next
                      })
                    }
                    onSent={handleSent}
                  />
                </div>
              )
            })}
          </section>
        </div>
      </div>
    </ChatAttachmentProvider>
  )
}
