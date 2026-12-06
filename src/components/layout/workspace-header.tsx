"use client"

import Link from "next/link"
import { MessageCircleIcon } from "lucide-react"

import { useRealtime } from "@/components/realtime-provider"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Typography } from "@/components/ui/typography"
import { NotificationMenu } from "@/modules/notifications/components/notification-menu"

export function WorkspaceHeader({ title }: { title: string }) {
  const { unreadCounts } = useRealtime()
  const unreadMessages = unreadCounts.messages

  return (
    <header className="sticky top-0 z-20 flex min-h-14 shrink-0 items-center gap-2 border-b border-border bg-card px-4 md:gap-4 md:px-6">
      <SidebarTrigger aria-label="Mở hoặc đóng điều hướng" />
      <Typography
        as="span"
        variant="product"
        className="min-w-0 flex-1 truncate"
      >
        {title}
      </Typography>
      <div className="flex shrink-0 items-center gap-1">
        <Button
          variant="ghost"
          nativeButton={false}
          aria-label={`Tin nhắn${unreadMessages > 0 ? `, ${unreadMessages} chưa đọc` : ""} (mở tab mới)`}
          tooltip="Tin nhắn (mở tab mới)"
          render={
            <Link href="/chats" target="_blank" rel="noopener noreferrer" />
          }
        >
          <MessageCircleIcon aria-hidden="true" />
          <span className="hidden lg:inline">Tin nhắn</span>
          {unreadMessages > 0 ? (
            <Badge variant="secondary" aria-hidden="true">
              {unreadMessages}
            </Badge>
          ) : null}
        </Button>
        <NotificationMenu compact />
      </div>
    </header>
  )
}
