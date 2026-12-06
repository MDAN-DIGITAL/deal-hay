"use client"

import Link from "next/link"

import { getShopDiscovery, getShops } from "@/api/catalog/queries"
import type { PublicShopsResponse } from "@/api/catalog/types"
import { DataPagination } from "@/components/layout/data-pagination"
import { EmptyState } from "@/components/layout/empty-state"
import { Button, buttonVariants } from "@/components/ui/button"
import { Typography } from "@/components/ui/typography"
import { QueryPlaceholder, useApiQuery } from "@/hooks/use-api-query"
import { CatalogSearchForm } from "@/modules/public/components/catalog-search-form"
import { PublicShopCard } from "@/modules/public/components/public-shop-card"
import { ShopDiscoveryFeed } from "@/modules/public/components/shop-discovery-feed"

export function PublicShopsPageContainer({
  discovering,
  requestedSearch,
  page,
  initialData,
}: {
  discovering: boolean
  requestedSearch?: string
  page?: string
  initialData?: PublicShopsResponse
}) {
  return (
    <div
      id="danh-sach"
      className="min-w-0 scroll-mt-36 space-y-6 md:scroll-mt-28"
      data-catalog-content="ready"
    >
      <header className="space-y-2">
        <Typography as="h1" variant="page">
          Gian hàng DealHay
        </Typography>
        <Typography variant="body" tone="muted">
          Tìm theo tên gian hàng hoặc xem các sản phẩm gợi ý từ từng shop.
        </Typography>
      </header>
      <nav aria-label="Trang gian hàng" className="flex flex-wrap gap-2">
        <Button
          nativeButton={false}
          render={
            <Link
              href="/shops"
              aria-current={discovering ? undefined : "page"}
            />
          }
          variant={discovering ? "ghost" : "secondary"}
        >
          Tất cả gian hàng
        </Button>
        <Button
          nativeButton={false}
          render={
            <Link
              href="/shops?view=discover"
              aria-current={discovering ? "page" : undefined}
            />
          }
          variant={discovering ? "secondary" : "ghost"}
        >
          Khám phá theo gian hàng
        </Button>
      </nav>
      {discovering ? (
        <PublicShopDiscovery />
      ) : (
        <PublicShopDirectory
          key={JSON.stringify([requestedSearch, page])}
          requestedSearch={requestedSearch}
          page={page}
          initialData={initialData}
        />
      )}
    </div>
  )
}

function PublicShopDiscovery() {
  const { data, error } = useApiQuery(
    "home-shop-discovery-v2",
    getShopDiscovery,
    { revalidateOnMount: "authenticated" }
  )

  if (!data) return <QueryPlaceholder error={error} />

  return (
    <ShopDiscoveryFeed
      key={JSON.stringify([data.personalized, data.shops])}
      initialShops={data.shops}
      personalized={data.personalized}
    />
  )
}

function PublicShopDirectory({
  requestedSearch,
  page,
  initialData,
}: {
  requestedSearch?: string
  page?: string
  initialData?: PublicShopsResponse
}) {
  const query = useApiQuery(
    JSON.stringify(["public-shops", requestedSearch, page]),
    () => getShops(requestedSearch, page),
    { initialData, revalidateOnMount: false, sessionSensitive: false }
  )

  if (!query.data) return <QueryPlaceholder error={query.error} />

  const { shops, filters } = query.data
  const search = filters.q
  const firstPage = search
    ? `/shops?${new URLSearchParams({ q: search })}`
    : "/shops"

  return (
    <div className="space-y-6">
      <div className="max-w-xl">
        <CatalogSearchForm
          key={JSON.stringify([search, shops.current_page])}
          action="/shops"
          search={search}
          label="Tìm gian hàng"
          placeholder="Tên hoặc mã gian hàng"
        />
      </div>
      <section className="space-y-4" aria-label="Danh sách cửa hàng">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Typography variant="body" tone="muted">
            {shops.data.length > 0
              ? `Hiển thị ${shops.from ?? 1}–${shops.to ?? shops.data.length} trên ${shops.total} cửa hàng`
              : `${shops.total} cửa hàng phù hợp`}
          </Typography>
          {search && shops.data.length > 0 ? (
            <Link
              href="/shops"
              className={buttonVariants({ variant: "ghost", size: "sm" })}
            >
              Xóa tìm kiếm
            </Link>
          ) : null}
        </div>
        {shops.data.length > 0 ? (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 desktop:grid-cols-4">
              {shops.data.map((shop) => (
                <PublicShopCard key={shop.code} shop={shop} />
              ))}
            </div>
            <DataPagination
              currentPage={shops.current_page}
              lastPage={shops.last_page}
              anchor="danh-sach"
            />
          </>
        ) : (
          <EmptyState
            title={
              shops.total > 0
                ? "Trang này không có cửa hàng"
                : "Chưa tìm thấy cửa hàng"
            }
            description={
              shops.total > 0
                ? "Quay lại trang đầu để xem danh sách cửa hàng."
                : search
                  ? "Thử tên khác hoặc nhập mã cửa hàng."
                  : "Các cửa hàng đang hoạt động sẽ xuất hiện tại đây."
            }
            action={
              shops.total > 0 || search ? (
                <Link
                  href={shops.total > 0 ? firstPage : "/shops"}
                  className={buttonVariants({ variant: "outline" })}
                >
                  {shops.total > 0 ? "Về trang đầu" : "Xóa tìm kiếm"}
                </Link>
              ) : undefined
            }
          />
        )}
      </section>
    </div>
  )
}
