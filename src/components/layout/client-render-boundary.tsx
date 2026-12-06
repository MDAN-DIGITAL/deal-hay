"use client"

import dynamic from "next/dynamic"
import { usePathname } from "next/navigation"
import type { ReactNode } from "react"

import PageLoading from "@/components/layout/page-loading"

const ClientRenderContent = dynamic(
  () =>
    import("@/components/layout/client-render-content").then(
      (module) => module.ClientRenderContent
    ),
  {
    ssr: false,
    loading: () => <PageLoading />,
  }
)

export function ClientRenderBoundary({
  children,
  storefront = false,
}: {
  children: ReactNode
  storefront?: boolean
}) {
  const pathname = usePathname()

  if (
    pathname === "/privacy" ||
    pathname === "/terms" ||
    (storefront &&
      (pathname === "/" ||
        /^\/categories\/[^/]+$/.test(pathname) ||
        /^\/shops(?:\/[^/]+(?:\/products\/[^/]+)?)?$/.test(pathname)))
  )
    return children

  return <ClientRenderContent>{children}</ClientRenderContent>
}
