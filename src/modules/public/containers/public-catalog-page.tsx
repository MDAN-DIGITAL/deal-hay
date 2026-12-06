import { notFound } from "next/navigation"

import { getPublicHome, PUBLIC_CATALOG_ERROR } from "@/api/catalog/server"
import type { HomeCatalogRequest } from "@/api/catalog/types"
import { HomePageContainer } from "@/modules/public/containers/home-page-container"
import {
  isUnfilteredCatalogRequest,
  type ParsedPublicCatalogQuery,
} from "@/modules/public/lib/public-catalog-query"

export async function PublicCatalogPage({
  query,
  categorySlug,
}: {
  query: ParsedPublicCatalogQuery
  categorySlug?: string
}) {
  const request: HomeCatalogRequest = {
    categorySlug,
    page: "1",
    q: query.search,
    ...query.filters,
  }
  const catalog = getPublicHome(request)
  const trending = isUnfilteredCatalogRequest(request)
    ? getPublicHome({ page: "1", sort: "popular", liked: true }).then(
        (result) => (result.status === "ready" ? result.data.products.data : [])
      )
    : undefined
  const result = await catalog

  if (
    categorySlug &&
    result.status === "ready" &&
    result.data.filters.category === ""
  )
    notFound()

  return (
    <HomePageContainer
      categorySlug={categorySlug}
      search={query.search}
      filters={query.filters}
      initialData={result.status === "ready" ? result.data : undefined}
      initialError={
        result.status === "ready" ? undefined : PUBLIC_CATALOG_ERROR
      }
      trending={trending}
    />
  )
}
