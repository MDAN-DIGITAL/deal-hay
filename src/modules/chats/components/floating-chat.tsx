"use client"

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react"
import dynamic from "next/dynamic"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Dialog,
  DialogTrigger,
  DialogPortal,
  DialogPopup,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "@/components/ui/dialog"
import {
  LogInIcon,
  Maximize2Icon,
  MessageCircleIcon,
  MinusIcon,
  ShieldCheckIcon,
} from "lucide-react"

import { useRealtime } from "@/components/realtime-provider"
import { useSession } from "@/components/session-provider"
import { EmptyState } from "@/components/layout/empty-state"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Typography } from "@/components/ui/typography"
import { getAuthPageHref } from "@/lib/auth-redirect"
import { ChatPageLink } from "@/components/chat-page-link"

const ChatsPanel = dynamic(
  () =>
    import("@/modules/chats/containers/chats-page-container").then(
      (module) => module.ChatsPageContainer
    ),
  {
    ssr: false,
    loading: () => (
      <Typography className="py-12 text-center" role="status" tone="muted">
        Đang mở tin nhắn...
      </Typography>
    ),
  }
)

const mobileQuery = "(width < 40rem)"
function subscribeToScreen(change: () => void) {
  const query = window.matchMedia(mobileQuery)
  query.addEventListener("change", change)
  return () => query.removeEventListener("change", change)
}
const isMobileScreen = () => window.matchMedia(mobileQuery).matches
const serverScreen = () => false

function FloatingChatWidget({
  currentUserId,
  hidden,
  loading,
}: {
  currentUserId?: string
  hidden: boolean
  loading: boolean
}) {
  const [expanded, setExpanded] = useState(false)
  const [opened, setOpened] = useState(false)
  const [selectedSlug, setSelectedSlug] = useState<string>()
  const handleConversationChange = useCallback((slug?: string) => {
    setSelectedSlug(slug)
  }, [])
  const popup = useRef<HTMLDivElement>(null)
  const mobile = useSyncExternalStore(
    subscribeToScreen,
    isMobileScreen,
    serverScreen
  )
  const { unreadCounts } = useRealtime()
  const open = expanded && !hidden
  const unread = Math.max(0, Math.trunc(unreadCounts.messages))

  useEffect(() => {
    if (!open || !mobile || !popup.current) return
    const element = popup.current
    const viewport = window.visualViewport
    const resize = () => {
      element.style.setProperty(
        "--chat-viewport-height",
        `${viewport?.height ?? window.innerHeight}px`
      )
      element.style.setProperty(
        "--chat-viewport-top",
        `${viewport?.offsetTop ?? 0}px`
      )
    }
    resize()
    viewport?.addEventListener("resize", resize)
    viewport?.addEventListener("scroll", resize)
    window.addEventListener("resize", resize)
    return () => {
      viewport?.removeEventListener("resize", resize)
      viewport?.removeEventListener("scroll", resize)
      window.removeEventListener("resize", resize)
      element.style.removeProperty("--chat-viewport-height")
      element.style.removeProperty("--chat-viewport-top")
    }
  }, [open, mobile])

  return (
    <Dialog
      open={open}
      modal={mobile}
      disablePointerDismissal
      onOpenChange={(next) => {
        setExpanded(next)
        if (next) setOpened(true)
      }}
    >
      {!hidden ? (
        <DialogTrigger
          render={
            <Button
              aria-label={
                unread
                  ? `Mở chat, ${unread} tin nhắn chưa đọc`
                  : "Mở chat với Deal Hay"
              }
              className="fixed end-4 bottom-safe z-40 sm:end-6 sm:bottom-6 [@media(max-height:30rem)]:hidden"
              size="icon-lg"
              title="Tin nhắn & hỗ trợ Deal Hay"
              tooltip="Tin nhắn & hỗ trợ Deal Hay"
            />
          }
        >
          <MessageCircleIcon aria-hidden="true" />
          {unread > 0 ? (
            <Badge
              aria-hidden="true"
              variant="counter"
              className="absolute -end-1 -top-1"
            >
              {unread > 99 ? "99+" : unread}
            </Badge>
          ) : null}
        </DialogTrigger>
      ) : null}
      <DialogPortal keepMounted>
        <DialogPopup ref={popup} variant="floating">
          <div className="flex shrink-0 items-center gap-2 border-b border-border bg-card px-4 pt-safe pb-3 sm:gap-3 sm:pt-3">
            <MessageCircleIcon
              className="size-5 shrink-0 text-primary"
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1">
              <DialogTitle>Tin nhắn</DialogTitle>
              <DialogDescription>Hỗ trợ và trò chuyện</DialogDescription>
            </div>
            <ChatPageLink
              aria-label="Mở trang tin nhắn đầy đủ"
              className={buttonVariants({ size: "icon-lg", variant: "ghost" })}
              href={
                selectedSlug
                  ? `/chats/${encodeURIComponent(selectedSlug)}`
                  : "/chats"
              }
              onClick={() => setExpanded(false)}
              title="Mở toàn màn hình"
            >
              <Maximize2Icon />
            </ChatPageLink>
            <DialogClose
              render={
                <Button
                  aria-label="Thu nhỏ chat"
                  tooltip="Thu nhỏ chat"
                  size="icon-lg"
                  variant="ghost"
                  title="Thu nhỏ chat"
                />
              }
            >
              <MinusIcon />
            </DialogClose>
          </div>
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
            {currentUserId && opened ? (
              <ChatsPanel
                currentUserId={currentUserId}
                embedded
                active={open}
                onConversationChange={handleConversationChange}
              />
            ) : loading ? (
              <Typography
                className="py-12 text-center"
                role="status"
                tone="muted"
              >
                Đang tải tài khoản...
              </Typography>
            ) : (
              <div className="grid flex-1 place-items-center p-4 sm:p-6">
                <EmptyState
                  title="DealHay Admin"
                  description="Đăng nhập để nhắn tin với đội ngũ hỗ trợ và các cửa hàng."
                  icon={<ShieldCheckIcon aria-hidden="true" />}
                  action={
                    <Link
                      className={buttonVariants()}
                      href={getAuthPageHref("/sign-in", "/chats")}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setExpanded(false)}
                    >
                      <LogInIcon aria-hidden="true" />
                      Đăng nhập để trò chuyện
                    </Link>
                  }
                />
              </div>
            )}
          </div>
        </DialogPopup>
      </DialogPortal>
    </Dialog>
  )
}

export function FloatingChat() {
  const { user, loading } = useSession()
  const pathname = usePathname()
  return (
    <FloatingChatWidget
      key={user?.id ?? "guest"}
      currentUserId={user?.id}
      loading={loading}
      hidden={pathname === "/chats" || pathname.startsWith("/chats/")}
    />
  )
}
