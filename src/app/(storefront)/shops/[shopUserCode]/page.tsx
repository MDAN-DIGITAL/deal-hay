import type { Metadata } from "next"
import { Suspense } from "react"

import PageLoading from "@/components/layout/page-loading"

import { PublicShopPageContent } from "./content"

export const metadata: Metadata = { title: "Gian hàng" }

export function generateStaticParams() {
  return []
}

export default function ShopPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <PublicShopPageContent />
    </Suspense>
  )
}
