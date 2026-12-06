import type { Metadata } from "next"

import { getPublicShops } from "@/api/catalog/server"
import { publicPageMetadata } from "@/lib/seo"
import { PublicShopsPageContainer } from "@/modules/public/containers/public-shops-page-container"
import { catalogPage, catalogSearch } from "@/modules/public/lib/catalog-query"

type PublicShopsPageProps = {
  searchParams: Promise<{
    page?: string | string[]
    q?: string | string[]
    view?: string | string[]
  }>
}

async function readShopsPage({ searchParams }: PublicShopsPageProps) {
  const query = await searchParams
  const discovering = query.view === "discover"
  const requestedSearch = catalogSearch(query.q)
  const page = catalogPage(query.page)
  const result = discovering
    ? undefined
    : await getPublicShops(requestedSearch, page)
  const data = result?.status === "ready" ? result.data : undefined

  return { discovering, requestedSearch, page, data }
}

export async function generateMetadata(
  props: PublicShopsPageProps
): Promise<Metadata> {
  const { discovering, requestedSearch, page, data } =
    await readShopsPage(props)
  const beyondLastPage =
    data !== undefined && Number(page) > (data.shops.last_page ?? 1)
  const filtered = discovering || Boolean(requestedSearch) || beyondLastPage
  const suffix = !filtered && Number(page) > 1 ? page : undefined
  const title = suffix ? `Cửa hàng – Trang ${suffix}` : "Cửa hàng"

  return {
    ...publicPageMetadata({
      path: suffix ? `/shops?page=${suffix}` : "/shops",
      title,
      description:
        "Khám phá gian hàng trên Deal Hay và xem các sản phẩm đang bán. Tìm cửa hàng theo tên hoặc mã gian hàng.",
    }),
    ...(filtered ? { robots: { index: false, follow: true } } : {}),
  }
}

export default async function PublicShopsPage(props: PublicShopsPageProps) {
  const { discovering, requestedSearch, page, data } =
    await readShopsPage(props)

  return (
    <PublicShopsPageContainer
      discovering={discovering}
      requestedSearch={requestedSearch}
      page={page}
      initialData={data}
    />
  )
}
