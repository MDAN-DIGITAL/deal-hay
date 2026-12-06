import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { getPublicCategory } from "@/api/catalog/server"
import { publicPageMetadata } from "@/lib/seo"
import { PublicCatalogPage } from "@/modules/public/containers/public-catalog-page"
import { catalogCategorySlug } from "@/modules/public/lib/catalog-url"
import {
  isUnfilteredCatalogRequest,
  parsePublicCatalogQuery,
  type PublicCatalogSearchParams,
} from "@/modules/public/lib/public-catalog-query"

type CategoryPageProps = {
  params: Promise<{ categorySlug: string }>
  searchParams: Promise<PublicCatalogSearchParams>
}

export async function generateMetadata({
  params,
  searchParams,
}: CategoryPageProps): Promise<Metadata> {
  const [{ categorySlug }, query] = await Promise.all([params, searchParams])
  const slug = catalogCategorySlug(categorySlug)
  if (!slug) notFound()

  const category = await getPublicCategory(slug)
  if (category.status === "not-found") notFound()

  const name = category.status === "ready" ? category.data.name : undefined
  const metadata = publicPageMetadata({
    path: `/categories/${slug}`,
    title: name ?? "Danh mục sản phẩm",
    description: name
      ? `Khám phá ${name} trên Deal Hay. Xem giá, thông tin sản phẩm và các cửa hàng đang bán.`
      : "Khám phá danh mục sản phẩm và tìm sản phẩm phù hợp trên Deal Hay.",
  })
  const { search, filters } = parsePublicCatalogQuery(query)
  return isUnfilteredCatalogRequest({ q: search, ...filters })
    ? metadata
    : { ...metadata, robots: { index: false, follow: true } }
}

export default async function CategoryPage({
  params,
  searchParams,
}: CategoryPageProps) {
  const [{ categorySlug }, query] = await Promise.all([params, searchParams])
  const normalizedSlug = catalogCategorySlug(categorySlug)
  if (!normalizedSlug) notFound()

  return (
    <PublicCatalogPage
      categorySlug={normalizedSlug}
      query={parsePublicCatalogQuery(query)}
    />
  )
}
