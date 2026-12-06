import Link from "next/link"
import {
  BadgeCheckIcon,
  FileTextIcon,
  HeartHandshakeIcon,
  ShieldCheckIcon,
} from "lucide-react"

import { Separator } from "@/components/ui/separator"
import { Brand } from "@/components/ui/brand"
import { buttonVariants } from "@/components/ui/button"
import { Typography } from "@/components/ui/typography"
import { ChatPageLink } from "@/components/chat-page-link"
import { SITE_CONTAINER_CLASS_NAME } from "@/components/layout/site-container"
import { cn } from "@/lib/utils"

const customerLinks = [
  {
    href: "/#cach-thuc-hoat-dong",
    label: "Cách thức hoạt động",
  },
  {
    href: "/terms",
    label: "Chính sách ưu đãi từ shop",
  },
  { href: "/terms", label: "Chính sách đổi trả" },
  { href: "/terms", label: "Điều khoản sử dụng" },
  { href: "/", label: "Khám phá sản phẩm" },
  { href: "/profile", label: "Tài khoản của tôi" },
  { href: "/chats", label: "Tin nhắn" },
]

const sellerLinks = [
  { href: "/sell", label: "Trở thành người bán" },
  { href: "/terms", label: "Chính sách giá" },
  { href: "/terms", label: "Chính sách phí 0%" },
  { href: "/terms", label: "Quy chế hoạt động" },
  { href: "/shop-manage", label: "Kênh người bán" },
]

function footerLinkGroup(title: string, links: typeof customerLinks) {
  return (
    <nav aria-label={title} className="min-w-0 space-y-3">
      <Typography as="h2" variant="store">
        {title}
      </Typography>
      <ul className="grid gap-2">
        {links.map((item) => {
          const NavigationLink = item.href === "/chats" ? ChatPageLink : Link
          return (
            <li key={item.label}>
              <NavigationLink
                className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-ring"
                href={item.href}
                target={item.href === "/shop-manage" ? "_blank" : undefined}
                rel={
                  item.href === "/shop-manage"
                    ? "noopener noreferrer"
                    : undefined
                }
                title={
                  item.href === "/shop-manage"
                    ? "Kênh người bán (mở trong tab mới)"
                    : undefined
                }
              >
                {item.label}
              </NavigationLink>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

export function SiteFooter() {
  return (
    <footer className="mt-8 border-t border-border bg-card lg:mt-12">
      <div
        className={cn(
          SITE_CONTAINER_CLASS_NAME,
          "grid grid-cols-2 gap-x-4 gap-y-8 py-8 md:grid-cols-3 lg:gap-12 lg:py-12"
        )}
      >
        <div className="col-span-2 space-y-3 md:col-span-1">
          <Link href="/" aria-label="DealHay - Trang chủ">
            <Brand />
          </Link>
          <Typography variant="body" tone="muted" className="max-w-sm">
            Khám phá sản phẩm, trò chuyện trực tiếp với cửa hàng và nhận hỗ trợ
            khi bạn cần.
          </Typography>
        </div>

        {footerLinkGroup("Dành cho khách hàng", customerLinks)}
        {footerLinkGroup("Dành cho người bán", sellerLinks)}
      </div>
      <Separator />
      <div
        className={cn(
          SITE_CONTAINER_CLASS_NAME,
          "grid gap-3 py-4 md:grid-cols-3"
        )}
      >
        <Typography
          variant="metadata"
          tone="muted"
          className="flex items-center gap-2"
        >
          <ShieldCheckIcon
            className="size-4 shrink-0 text-primary"
            aria-hidden="true"
          />{" "}
          Bảo vệ thông tin tài khoản
        </Typography>
        <Typography
          variant="metadata"
          tone="muted"
          className="flex items-center gap-2"
        >
          <BadgeCheckIcon
            className="size-4 shrink-0 text-primary"
            aria-hidden="true"
          />{" "}
          Thông tin sản phẩm minh bạch
        </Typography>
        <Typography
          variant="metadata"
          tone="muted"
          className="flex items-center gap-2"
        >
          <HeartHandshakeIcon
            className="size-4 shrink-0 text-primary"
            aria-hidden="true"
          />{" "}
          Hỗ trợ khi có khiếu nại
        </Typography>
      </div>
      <Separator />
      <div
        className={cn(
          SITE_CONTAINER_CLASS_NAME,
          "flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between"
        )}
      >
        <Typography variant="metadata" tone="muted">
          © 2026 DealHay
        </Typography>
        <nav
          className="flex flex-wrap items-center gap-x-3 gap-y-1"
          aria-label="Thông tin pháp lý"
        >
          <Link
            href="/privacy"
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            <ShieldCheckIcon className="size-3.5 shrink-0" aria-hidden="true" />
            Chính sách bảo mật
          </Link>
          <Link
            href="/terms"
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            <FileTextIcon className="size-3.5 shrink-0" aria-hidden="true" />
            Điều khoản sử dụng
          </Link>
        </nav>
      </div>
    </footer>
  )
}
