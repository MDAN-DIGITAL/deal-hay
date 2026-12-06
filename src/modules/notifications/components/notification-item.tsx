"use client"

import Link from "next/link"
import {
  ArrowUpRightIcon,
  BellIcon,
  CircleAlertIcon,
  LifeBuoyIcon,
  ShoppingBagIcon,
  StoreIcon,
  UserRoundIcon,
} from "lucide-react"

import { ChatPageLink } from "@/components/chat-page-link"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Item } from "@/components/ui/item"
import { Surface } from "@/components/ui/surface"
import { Typography } from "@/components/ui/typography"
import { NotificationAppealForm } from "@/modules/notifications/components/notification-appeal-form"
import { UserAvatar } from "@/components/user-avatar"
import { cn } from "@/lib/utils"
import { parseChatNavigationTarget } from "@/modules/chats/lib/chat-navigation"
import {
  notificationPresentation,
  notificationTimestamp,
} from "@/modules/notifications/lib/notification-presentation"
import {
  notificationToastHref,
  toastAvatar,
} from "@/modules/realtime/lib/toast-destination"
import type { AppNotification } from "@/types/notification"

const categoryIcons = {
  order: ShoppingBagIcon,
  support: LifeBuoyIcon,
  warning: CircleAlertIcon,
  shop: StoreIcon,
  account: UserRoundIcon,
  general: BellIcon,
}

export function NotificationItem({
  notification,
  now,
  origin,
  onOpen,
}: {
  notification: AppNotification
  now: number
  origin: string
  onOpen: () => void
}) {
  const unread = !notification.read_at
  const presentation = notificationPresentation(notification.category ?? "")
  const CategoryIcon = categoryIcons[presentation.kind]
  const timestamp = notificationTimestamp(notification.created_at, now)
  const sender = toastAvatar(notification, "Deal Hay")
  const actionHref = notificationToastHref(notification, origin)
  const DestinationLink =
    actionHref && parseChatNavigationTarget(actionHref.split(/[?#]/, 1)[0])
      ? ChatPageLink
      : Link

  return (
    <Item render={<li />} selected={unread} size="sm" variant="outline">
      <div className="flex w-full min-w-0 items-start gap-3">
        <div className="relative h-10 w-10 shrink-0">
          {notification.sender || sender.src ? (
            <>
              <UserAvatar name={sender.name} size="lg" src={sender.src} />
              <span className="absolute -right-1 -bottom-1 flex size-5 items-center justify-center rounded-full bg-card text-primary ring-2 ring-card">
                <CategoryIcon aria-hidden="true" className="size-3" />
              </span>
            </>
          ) : (
            <span
              className={cn(
                "flex size-10 items-center justify-center rounded-full bg-secondary text-muted-foreground",
                unread && "bg-primary/10 text-primary",
                presentation.kind === "warning" && "bg-warning/10 text-warning"
              )}
            >
              <CategoryIcon aria-hidden="true" className="size-5" />
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div
            data-notification-id={notification.id}
            data-unread={unread}
            className="min-w-0"
          >
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <Typography
                as="span"
                variant="metadata"
                tone="muted"
                className="wrap-anywhere"
              >
                {presentation.label} · {sender.name}
              </Typography>
              <Badge variant={unread ? "default" : "secondary"}>
                {unread ? "Chưa đọc" : "Đã đọc"}
              </Badge>
            </div>
            <Typography as="h2" variant="product" className="wrap-anywhere">
              {notification.title}
            </Typography>
            <Typography
              variant="body"
              tone="muted"
              className="mt-1 wrap-anywhere whitespace-pre-line"
            >
              {notification.body}
            </Typography>
            <time
              aria-label={timestamp.exact}
              className="mt-2 block"
              dateTime={timestamp.dateTime}
              title={timestamp.exact}
            >
              <Typography as="span" variant="metadata" tone="muted">
                {timestamp.relative}
              </Typography>
            </time>
          </div>

          {actionHref ? (
            <Button
              aria-label={`${presentation.actionLabel}: ${notification.title}`}
              className="mt-2"
              size="sm"
              variant="link"
              nativeButton={false}
              render={<DestinationLink href={actionHref} />}
              onClick={onOpen}
            >
              {presentation.actionLabel}
              <ArrowUpRightIcon aria-hidden="true" />
            </Button>
          ) : null}

          <Accordion className="mt-1">
            <AccordionItem value="appeal">
              <AccordionTrigger>Cần hỗ trợ về thông báo này?</AccordionTrigger>
              <AccordionContent>
                <Surface variant="inset" padding="sm">
                  <NotificationAppealForm notificationId={notification.id} />
                </Surface>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </div>
    </Item>
  )
}
