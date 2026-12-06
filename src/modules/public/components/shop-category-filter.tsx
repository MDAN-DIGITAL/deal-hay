"use client"

import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"

import { AppSelect } from "@/components/app-select"
import type { ShopProductPagination } from "@/api/catalog/types"
import { DataPagination } from "@/components/layout/data-pagination"
import { EmptyState } from "@/components/layout/empty-state"
import { MARKETPLACE_PRODUCT_GRID_CLASS_NAME } from "@/components/layout/site-container"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"
import { Skeleton } from "@/components/ui/skeleton"
import { Typography } from "@/components/ui/typography"
import { QueryPlaceholder } from "@/hooks/use-api-query"
import { ProductCard } from "@/modules/public/components/product-card"
import { productPricing } from "@/modules/public/lib/product-pricing"
import type { PublicProductSummary } from "@/types/catalog"

const shopSortOptions = [
  { value: "newest", label: "Mới nhất" },
  { value: "price_asc", label: "Giá thấp đến cao" },
  { value: "price_desc", label: "Giá cao đến thấp" },
]

export function ShopCategoryFilter({
  categories,
  products,
  pagination,
  activeCategory,
  error,
  shopUserCode,
}: {
  categories: string[]
  products?: PublicProductSummary[]
  pagination?: ShopProductPagination
  activeCategory?: string
  error?: Error
  shopUserCode: string
}) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const router = useRouter()
  const requestedSort = searchParams.get("sort")
  const sort =
    requestedSort === "price_asc" || requestedSort === "price_desc"
      ? requestedSort
      : "newest"
  const sortedProducts =
    products && sort !== "newest"
      ? [...products].sort((first, second) => {
          const difference =
            productPricing(first).salePrice - productPricing(second).salePrice
          return sort === "price_asc" ? difference : -difference
        })
      : products
  const setSort = (next: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (next === "newest") params.delete("sort")
    else params.set("sort", next)
    const query = params.toString()
    router.replace(`${pathname}${query ? `?${query}` : ""}#san-pham`, {
      scroll: false,
    })
  }
  const visibleCategories =
    activeCategory && !categories.includes(activeCategory)
      ? [...categories, activeCategory]
      : categories
  const hrefForCategory = (category?: string) => {
    const params = new URLSearchParams(searchParams.toString())
    params.delete("page")
    if (category) params.set("category", category)
    else params.delete("category")
    const query = params.toString()
    return `${pathname}${query ? `?${query}` : ""}#san-pham`
  }

  return (
    <div className="min-w-0 space-y-5">
      <nav aria-label="Danh mục sản phẩm của cửa hàng">
        <ScrollArea className="w-full">
          <div className="flex w-max gap-2 pb-3">
            {[undefined, ...visibleCategories].map((category) => (
              <Link
                key={category ?? "all-products"}
                href={hrefForCategory(category)}
                aria-current={activeCategory === category ? "true" : undefined}
                className={buttonVariants({
                  variant: activeCategory === category ? "default" : "outline",
                })}
              >
                {category ?? "Tất cả sản phẩm"}
              </Link>
            ))}
          </div>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
      </nav>

      {!products || !pagination ? (
        error ? (
          <QueryPlaceholder error={error} />
        ) : (
          <div
            role="status"
            aria-label="Đang tải sản phẩm"
            className="space-y-5"
          >
            <Skeleton className="h-5 w-56 max-w-full" />
            <div className={MARKETPLACE_PRODUCT_GRID_CLASS_NAME}>
              {Array.from({ length: 12 }, (_, index) => (
                <Card key={index} variant="product" aria-hidden="true">
                  <Skeleton className="aspect-square w-full rounded-none" />
                  <CardContent>
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-5 w-1/2" />
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Typography variant="metadata" tone="muted" aria-live="polite">
              {products.length > 0
                ? `Hiển thị ${pagination.from}–${pagination.to} trên ${pagination.total.toLocaleString("vi-VN")} sản phẩm`
                : `${pagination.total.toLocaleString("vi-VN")} sản phẩm${activeCategory ? " trong danh mục" : ""}`}
            </Typography>
            {products.length > 1 ? (
              <div className="flex flex-wrap items-center gap-2">
                <Typography variant="metadata" tone="muted">
                  Sắp xếp trang này
                </Typography>
                <AppSelect
                  aria-label="Sắp xếp sản phẩm trên trang này"
                  options={shopSortOptions}
                  placeholder="Chọn cách sắp xếp"
                  value={sort}
                  onValueChange={setSort}
                  className="w-48 max-w-full"
                />
              </div>
            ) : null}
          </div>

          {sortedProducts && sortedProducts.length > 0 ? (
            <>
              <div className={MARKETPLACE_PRODUCT_GRID_CLASS_NAME}>
                {sortedProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    showStock
                    cartShopCode={shopUserCode}
                    href={`/shops/${encodeURIComponent(shopUserCode)}/products/${encodeURIComponent(product.slug)}`}
                    product={product}
                  />
                ))}
              </div>
              <DataPagination
                currentPage={pagination.current_page}
                lastPage={pagination.last_page}
                anchor="san-pham"
              />
            </>
          ) : (
            <EmptyState
              title={
                pagination.total > 0
                  ? "Trang này không có sản phẩm"
                  : activeCategory
                    ? "Danh mục chưa có sản phẩm"
                    : "Cửa hàng chưa có sản phẩm"
              }
              description={
                pagination.total > 0
                  ? "Quay lại trang đầu để xem sản phẩm của cửa hàng."
                  : activeCategory
                    ? "Thử chọn tất cả sản phẩm hoặc một danh mục khác."
                    : "Sản phẩm sẽ xuất hiện khi cửa hàng cập nhật thêm."
              }
              action={
                pagination.total > 0 || activeCategory ? (
                  <Link
                    href={hrefForCategory(
                      pagination.total > 0 ? activeCategory : undefined
                    )}
                    className={buttonVariants({ variant: "outline" })}
                  >
                    {pagination.total > 0 ? "Về trang đầu" : "Tất cả sản phẩm"}
                  </Link>
                ) : undefined
              }
            />
          )}
        </>
      )}
    </div>
  )
}
