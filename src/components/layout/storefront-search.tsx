"use client"

import { Suspense } from "react"
import { useParams, usePathname, useSearchParams } from "next/navigation"

import { singleRouteQueryValue } from "@/lib/route-query"
import { CatalogSearchForm } from "@/modules/public/components/catalog-search-form"
import { catalogSearch } from "@/modules/public/lib/catalog-query"
import { catalogCategorySlug } from "@/modules/public/lib/catalog-url"

function ProductSearch({
  search = "",
  action = "/search",
  categorySlug,
}: {
  search?: string
  action?: string
  categorySlug?: string
}) {
  return (
    <CatalogSearchForm
      compact
      action={action}
      categorySlug={categorySlug}
      search={search}
      label="Tìm sản phẩm"
      placeholder="Tìm theo tên hoặc mã sản phẩm"
    />
  )
}

function CurrentProductSearch() {
  const pathname = usePathname()
  const { categorySlug } = useParams<{ categorySlug?: string }>()
  const params = useSearchParams()
  const onSearch = pathname === "/search"
  const search =
    categorySlug || onSearch
      ? catalogSearch(singleRouteQueryValue(params, "q"))
      : undefined
  const action = categorySlug ? pathname : "/search"

  return (
    <ProductSearch
      key={JSON.stringify([pathname, search, action])}
      search={search}
      action={action}
      categorySlug={categorySlug && catalogCategorySlug(categorySlug)}
    />
  )
}

export function StorefrontSearch() {
  return (
    <Suspense fallback={<ProductSearch />}>
      <CurrentProductSearch />
    </Suspense>
  )
}
