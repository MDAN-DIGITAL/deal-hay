"use client"

import { usePathname } from "next/navigation"
import { SITE_CONTAINER_CLASS_NAME } from "@/components/layout/site-container"
import { SiteHeader } from "@/components/layout/site-header"
import { SiteFooter } from "@/components/layout/site-footer"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export function SiteShell({
  children,
  storefront,
}: {
  children: React.ReactNode
  storefront?: boolean
}) {
  const pathname = usePathname()
  const shopManagement =
    pathname === "/shop-manage" || pathname.startsWith("/shop-manage/")
  const chat = pathname === "/chats" || pathname.startsWith("/chats/")
  const admin = pathname === "/admin" || pathname.startsWith("/admin/")

  if (shopManagement || admin)
    return <div className="min-h-svh">{children}</div>

  return (
    <div className="flex min-h-svh flex-col">
      {!chat ? (
        <>
          <a
            className={buttonVariants({
              className:
                "sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-50",
            })}
            href="#noi-dung-chinh"
          >
            Chuyển đến nội dung chính
          </a>
          <SiteHeader storefront={storefront} />
        </>
      ) : null}
      <main
        id="noi-dung-chinh"
        tabIndex={chat ? undefined : -1}
        className={
          chat
            ? "h-dvh min-h-0 w-full overflow-hidden"
            : cn(
                SITE_CONTAINER_CLASS_NAME,
                "flex-1",
                storefront ? "py-4 sm:py-6 lg:py-8" : "py-6 sm:py-8"
              )
        }
      >
        {children}
      </main>
      {!chat ? <SiteFooter /> : null}
    </div>
  )
}
