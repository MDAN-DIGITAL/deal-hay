import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { getPublicShop } from "@/api/catalog/server"
import {
  absoluteSiteUrl,
  publicPageMetadata,
  seoImageUrl,
  serializeJsonLd,
  shopPath,
} from "@/lib/seo"
import { ShopPageContainer } from "@/modules/public/containers/shop-page-container"
import { catalogPage, catalogSearch } from "@/modules/public/lib/catalog-query"

type ShopPageProps = {
  params: Promise<{ shopUserCode: string }>
  searchParams: Promise<{
    category?: string | string[]
    page?: string | string[]
    sort?: string | string[]
  }>
}

async function readShopPage({ params, searchParams }: ShopPageProps) {
  const [{ shopUserCode }, query] = await Promise.all([params, searchParams])
  const category = catalogSearch(query.category)
  const page = catalogPage(query.page)
  const result = await getPublicShop(shopUserCode, category, page)

  return { shopUserCode, query, category, page, result }
}

export async function generateMetadata(
  props: ShopPageProps
): Promise<Metadata> {
  const { shopUserCode, query, category, page, result } =
    await readShopPage(props)
  if (result.status === "not-found") notFound()

  const data = result.status === "ready" ? result.data : undefined
  const shop = data?.shop
  const filtered =
    Boolean(category) ||
    query.sort === "price_asc" ||
    query.sort === "price_desc"
  const beyondLastPage =
    data !== undefined && Number(page) > data.product_pagination.last_page
  const directory = shopPath(shop?.code ?? shopUserCode)
  const suffix =
    !filtered && !beyondLastPage && Number(page) > 1 ? page : undefined
  const path = suffix ? `${directory}?page=${suffix}` : directory
  const name = shop?.name ?? "Gian hàng"
  const title = suffix ? `${name} – Trang ${suffix}` : name
  const count = shop?.products_count ?? 0
  const description = count
    ? `Xem ${count.toLocaleString("vi-VN")} sản phẩm của ${name} trên Deal Hay.`
    : `Xem các sản phẩm đang bán và thông tin của ${name} trên Deal Hay.`
  const image =
    seoImageUrl(shop?.avatar_url) ??
    data?.products
      .map((product) => seoImageUrl(product.image_url))
      .find(Boolean)

  return {
    ...publicPageMetadata({
      path,
      title,
      description,
      image: image ?? undefined,
      imageAlt: name,
    }),
    ...(filtered || beyondLastPage
      ? { robots: { index: false, follow: true } }
      : {}),
  }
}

export default async function ShopPage(props: ShopPageProps) {
  const { shopUserCode, category, page, result } = await readShopPage(props)
  if (result.status === "not-found") notFound()

  const initialData = result.status === "ready" ? result.data : undefined
  const shop = initialData?.shop
  const breadcrumb = shop
    ? {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Trang chủ",
            item: absoluteSiteUrl(),
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Gian hàng",
            item: absoluteSiteUrl("/shops"),
          },
          { "@type": "ListItem", position: 3, name: shop.name },
        ],
      }
    : undefined

  return (
    <>
      {breadcrumb && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumb) }}
        />
      )}
      <ShopPageContainer
        key={JSON.stringify([shopUserCode, category, page])}
        shopUserCode={shopUserCode}
        category={category}
        page={page}
        initialData={initialData}
      />
    </>
  )
}
