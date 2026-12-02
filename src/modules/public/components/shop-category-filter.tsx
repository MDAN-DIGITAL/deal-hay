"use client"

import Link from "next/link"
import { usePathname, useSearchParams } from "next/navigation"

import type { ShopProductPagination } from "@/api/catalog/types"
import { DataPagination } from "@/components/layout/data-pagination"
import { EmptyState } from "@/components/layout/empty-state"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"
import { Skeleton } from "@/components/ui/skeleton"
import { QueryPlaceholder } from "@/hooks/use-api-query"
import { ProductCard } from "@/modules/public/components/product-card"
import type { PublicProductSummary } from "@/types/catalog"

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
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
              {Array.from({ length: 12 }, (_, index) => (
                <Card key={index} className="gap-0 py-0" aria-hidden="true">
                  <Skeleton className="aspect-square w-full rounded-none" />
                  <CardContent className="gap-3 p-3 sm:p-4">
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
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {products.length > 0
              ? `Hiển thị ${pagination.from}–${pagination.to} trên ${pagination.total.toLocaleString("vi-VN")} sản phẩm`
              : `${pagination.total.toLocaleString("vi-VN")} sản phẩm${activeCategory ? " trong danh mục" : ""}`}
          </p>

          {products.length > 0 ? (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
                {products.map((product) => (
                  <ProductCard
                    key={product.id}
                    showStock
                    eyebrow={product.label ?? "Sản phẩm đang kinh doanh"}
                    href={`/shops/${shopUserCode}/products/${product.slug}`}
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
