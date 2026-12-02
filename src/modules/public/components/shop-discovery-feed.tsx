"use client"

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react"
import Link from "next/link"
import { ArrowRightIcon, CircleCheckIcon, RotateCwIcon } from "lucide-react"

import { getShopDiscovery } from "@/api/catalog/queries"
import type { ShopDiscoveryResponse } from "@/api/catalog/types"
import { EmptyState } from "@/components/layout/empty-state"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { CardTitle } from "@/components/ui/card"
import { Spinner } from "@/components/ui/spinner"
import { ShopProductShelf } from "@/modules/public/components/shop-product-shelf"

export function ShopDiscoveryFeed({
  initialShops,
  personalized,
  controls,
}: {
  initialShops: ShopDiscoveryResponse["shops"]
  personalized: boolean
  controls: ReactNode
}) {
  const [shops, setShops] = useState(initialShops.data)
  const [page, setPage] = useState(initialShops.current_page)
  const [lastPage, setLastPage] = useState(initialShops.last_page)
  const [total, setTotal] = useState(initialShops.total)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(false)
  const sentinelRef = useRef<HTMLDivElement>(null)
  const loadingRef = useRef(false)
  const mountedRef = useRef(true)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  const loadMore = useCallback(async () => {
    if (loadingRef.current || page >= lastPage) return
    loadingRef.current = true
    setLoading(true)
    setError(false)
    try {
      const response = await getShopDiscovery(page + 1)
      if (!mountedRef.current) return
      setShops((current) => {
        const knownCodes = new Set(current.map((shop) => shop.code))
        return [
          ...current,
          ...response.shops.data.filter((shop) => !knownCodes.has(shop.code)),
        ]
      })
      setPage(response.shops.current_page)
      setLastPage(response.shops.last_page)
      setTotal(response.shops.total)
    } catch {
      if (mountedRef.current) setError(true)
    } finally {
      loadingRef.current = false
      if (mountedRef.current) setLoading(false)
    }
  }, [page, lastPage])

  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel || page >= lastPage || error || loading) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) void loadMore()
      },
      { rootMargin: "600px 0px" }
    )
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [page, lastPage, error, loading, loadMore])

  return (
    <section
      aria-labelledby="shop-discovery-heading"
      className="min-w-0 space-y-4"
      data-discovery-feed
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <CardTitle
            as="h2"
            id="shop-discovery-heading"
            className="text-xl sm:text-2xl"
          >
            {personalized
              ? "Gian hàng dành cho bạn"
              : "Khám phá theo gian hàng"}
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Xem sản phẩm gợi ý và ghé gian hàng bạn thích.
          </p>
        </div>
        <Button
          nativeButton={false}
          render={<Link href="/shops" />}
          variant="ghost"
          size="sm"
        >
          Tất cả gian hàng
          <ArrowRightIcon aria-hidden="true" />
        </Button>
      </div>

      {controls}

      {shops.length > 0 ? (
        <>
          <div className="min-w-0 space-y-5 sm:space-y-6">
            {shops.map((shop, index) => (
              <div
                key={shop.code}
                data-discovery-shop={shop.code}
                className="min-w-0 scroll-mt-36 sm:scroll-mt-24"
              >
                <ShopProductShelf shop={shop} priorityImage={index === 0} />
              </div>
            ))}
          </div>
          <div
            ref={sentinelRef}
            className="flex min-h-24 flex-col items-center justify-center gap-3 py-4"
          >
            <p aria-live="polite" className="text-sm text-muted-foreground">
              Đang hiển thị {shops.length} trong {total} gian hàng
            </p>
            {error ? (
              <Alert variant="destructive" className="w-auto">
                <AlertDescription>
                  Chưa tải được gian hàng tiếp theo. Bạn có thể thử lại.
                </AlertDescription>
                <Button variant="outline" onClick={() => void loadMore()}>
                  <RotateCwIcon aria-hidden="true" />
                  Thử tải lại gian hàng
                </Button>
              </Alert>
            ) : null}
            {loading ? (
              <span
                role="status"
                className="inline-flex items-center gap-2 text-sm text-muted-foreground"
              >
                <Spinner aria-hidden="true" />
                Đang tải gian hàng…
              </span>
            ) : page < lastPage ? (
              <span className="sr-only">Cuộn để tải thêm gian hàng</span>
            ) : (
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <CircleCheckIcon
                  aria-hidden="true"
                  className="size-4 text-success"
                />
                Bạn đã xem tất cả gian hàng.
              </p>
            )}
          </div>
        </>
      ) : (
        <EmptyState
          title="Chưa có gian hàng"
          description="Các gian hàng có sản phẩm đang bán sẽ xuất hiện tại đây."
        />
      )}
    </section>
  )
}
