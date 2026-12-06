"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useRef, useState } from "react"
import {
  ActivityIcon,
  HouseIcon,
  LayoutGridIcon,
  LogInIcon,
  MessageCircleIcon,
  ShieldCheckIcon,
  ShoppingCartIcon,
  StoreIcon,
  TicketPercentIcon,
  UserPlusIcon,
  UserRoundIcon,
  Volume2Icon,
  type LucideIcon,
} from "lucide-react"

import { useSession } from "@/components/session-provider"
import { NotificationSoundDialog } from "@/components/layout/notification-sound-toggle"
import { SignOutButton } from "@/components/layout/sign-out-button"
import { StorefrontSearch } from "@/components/layout/storefront-search"
import { UnreadNavigationLink } from "@/components/layout/unread-count-badge"
import { Badge } from "@/components/ui/badge"
import { Brand } from "@/components/ui/brand"
import { SITE_CONTAINER_CLASS_NAME } from "@/components/layout/site-container"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Skeleton } from "@/components/ui/skeleton"
import { Typography } from "@/components/ui/typography"
import { UserAvatar } from "@/components/user-avatar"
import { cn } from "@/lib/utils"
import { useCart } from "@/modules/cart/lib/cart-store"
import { NotificationMenu } from "@/modules/notifications/components/notification-menu"

type AccountLink = {
  href: string
  label: string
  icon: LucideIcon
  newTab?: boolean
}

const browseItems: AccountLink[] = [
  { href: "/", label: "Khám phá sản phẩm", icon: HouseIcon },
  { href: "/cart", label: "Giỏ hàng", icon: ShoppingCartIcon },
  { href: "/shops", label: "Cửa hàng", icon: StoreIcon },
]

const marketplaceLinks: AccountLink[] = [
  { href: "/", label: "Sản phẩm", icon: HouseIcon },
  { href: "/#danh-muc", label: "Danh mục", icon: LayoutGridIcon },
  { href: "/shops", label: "Gian hàng", icon: StoreIcon },
]

const memberItems: AccountLink[] = [
  { href: "/profile", label: "Hồ sơ cá nhân", icon: UserRoundIcon },
  { href: "/discount-codes", label: "Mã giảm giá", icon: TicketPercentIcon },
]

const guestItems: AccountLink[] = [
  { href: "/sign-in", label: "Đăng nhập", icon: LogInIcon },
  { href: "/sign-up", label: "Tạo tài khoản", icon: UserPlusIcon },
]

const sellerItems: AccountLink[] = [
  {
    href: "/shop-manage",
    label: "Kênh người bán",
    icon: StoreIcon,
    newTab: true,
  },
]

const adminItems: AccountLink[] = [
  { href: "/admin", label: "Quản trị", icon: ShieldCheckIcon },
  { href: "/diagnostics", label: "Chẩn đoán hệ thống", icon: ActivityIcon },
]

function isCurrentPage(pathname: string, href: string) {
  return pathname === href || (href !== "/" && pathname.startsWith(`${href}/`))
}

function CartLink({ active }: { active: boolean }) {
  const cart = useCart()
  const count = cart.reduce((sum, item) => sum + item.quantity, 0)
  const label = count > 0 ? `Giỏ hàng, ${count} sản phẩm` : "Giỏ hàng"

  return (
    <Button
      aria-label={label}
      className="relative"
      nativeButton={false}
      render={<Link href="/cart" aria-current={active ? "page" : undefined} />}
      size="icon"
      tooltip={label}
      variant="navigation"
    >
      <ShoppingCartIcon aria-hidden="true" />
      {count > 0 ? (
        <Badge
          aria-hidden="true"
          variant="counter"
          className="absolute -end-1 -top-1"
        >
          {count > 99 ? "99+" : count}
        </Badge>
      ) : null}
    </Button>
  )
}

export function SiteHeader({
  storefront = false,
}: { storefront?: boolean } = {}) {
  const { user, loading } = useSession()
  const pathname = usePathname()
  const accountTriggerRef = useRef<HTMLButtonElement>(null)
  const [soundSettingsOpen, setSoundSettingsOpen] = useState(false)
  const items = [
    ...(storefront ? [] : browseItems),
    ...(user ? memberItems : guestItems),
    ...(user?.role === "shop_owner" ? sellerItems : []),
    ...(user?.role === "administrator" ? adminItems : []),
  ]

  return (
    <header className="relative z-40 w-full border-b border-border bg-card md:sticky md:top-0">
      <div
        className={cn(
          SITE_CONTAINER_CLASS_NAME,
          "flex flex-wrap items-center gap-x-3 gap-y-3 py-3 md:flex-nowrap md:gap-x-6"
        )}
      >
        <Link href="/" aria-label="DealHay - Trang chủ" className="shrink-0">
          <Brand compact />
        </Link>

        {storefront ? (
          <div className="order-last min-w-0 basis-full md:order-none md:mx-auto md:max-w-2xl md:flex-1 md:basis-auto">
            <StorefrontSearch />
          </div>
        ) : null}

        <div className="ms-auto flex shrink-0 items-center gap-1">
          <CartLink active={pathname === "/cart"} />
          <UnreadNavigationLink
            badgeClassName="absolute -end-1 -top-1"
            className="relative"
            href="/chats"
            kind="messages"
            label="Mở tin nhắn"
            size="icon"
          >
            <MessageCircleIcon aria-hidden="true" />
          </UnreadNavigationLink>
          <NotificationMenu compact />

          {loading ? (
            <div
              aria-busy="true"
              aria-label="Đang tải tài khoản"
              className="flex size-10 shrink-0 items-center justify-center"
            >
              <Skeleton className="size-7" />
            </div>
          ) : (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    ref={accountTriggerRef}
                    aria-label="Mở menu tài khoản"
                    size="icon"
                    variant="ghost"
                  />
                }
              >
                {user ? (
                  <UserAvatar name={user.full_name} src={user.avatar_url} />
                ) : (
                  <UserRoundIcon aria-hidden="true" />
                )}
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64">
                <DropdownMenuGroup>
                  {user ? (
                    <>
                      <DropdownMenuLabel>
                        <Typography
                          as="span"
                          variant="product"
                          className="block truncate"
                        >
                          {user.full_name}
                        </Typography>
                        <Typography
                          as="span"
                          variant="metadata"
                          tone="muted"
                          className="block truncate"
                        >
                          {user.email}
                        </Typography>
                      </DropdownMenuLabel>
                      <DropdownMenuSeparator />
                    </>
                  ) : null}
                  {items.map(({ href, icon: Icon, label, newTab }) => (
                    <DropdownMenuItem
                      key={href}
                      render={
                        <Link
                          href={href}
                          aria-current={
                            isCurrentPage(pathname, href) ? "page" : undefined
                          }
                          target={newTab ? "_blank" : undefined}
                          rel={newTab ? "noopener noreferrer" : undefined}
                          title={
                            newTab ? `${label} (mở trong tab mới)` : undefined
                          }
                        />
                      }
                    >
                      <Icon aria-hidden="true" /> {label}
                    </DropdownMenuItem>
                  ))}
                  {user ? (
                    <DropdownMenuItem
                      onClick={() => setSoundSettingsOpen(true)}
                    >
                      <Volume2Icon aria-hidden="true" /> Âm thanh và thông báo
                    </DropdownMenuItem>
                  ) : null}
                </DropdownMenuGroup>
                {user ? (
                  <>
                    <DropdownMenuSeparator />
                    <SignOutButton inMenu />
                  </>
                ) : null}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>

      {storefront ? (
        <nav
          aria-label="Mua sắm"
          className={cn(
            SITE_CONTAINER_CLASS_NAME,
            "flex items-center gap-1 overflow-x-auto pt-1 pb-2 md:gap-2"
          )}
        >
          {marketplaceLinks.map(({ href, label, icon: Icon }) => (
            <Button
              key={href}
              nativeButton={false}
              render={
                href === "/#danh-muc" ? (
                  <a href={href} />
                ) : (
                  <Link
                    href={href}
                    aria-current={
                      isCurrentPage(pathname, href) ? "page" : undefined
                    }
                  />
                )
              }
              size="sm"
              variant="navigation"
            >
              <Icon aria-hidden="true" className="hidden sm:block" />
              {label}
            </Button>
          ))}
          <Button
            className="ms-auto hidden sm:inline-flex"
            nativeButton={false}
            render={<Link href="/sell" />}
            size="sm"
            startIcon={<StoreIcon />}
            variant="ghost"
          >
            Bán hàng cùng DealHay
          </Button>
        </nav>
      ) : null}

      {user ? (
        <NotificationSoundDialog
          open={soundSettingsOpen}
          onOpenChange={setSoundSettingsOpen}
          finalFocus={accountTriggerRef}
        />
      ) : null}
    </header>
  )
}
