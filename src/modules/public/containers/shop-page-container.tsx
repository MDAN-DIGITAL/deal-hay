"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { useState } from "react"
import {
  BadgeCheckIcon,
  HeartIcon,
  MailIcon,
  MapPinIcon,
  PackageIcon,
  PhoneIcon,
  StarIcon,
  UsersIcon,
} from "lucide-react"

import { getShop } from "@/api/catalog/queries"
import { ApiError } from "@/api/client"
import type { ShopResponse } from "@/api/catalog/types"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { StatCard } from "@/components/ui/section"
import { buttonVariants } from "@/components/ui/button"
import { UserAvatar } from "@/components/user-avatar"
import { useApiQuery, QueryPlaceholder } from "@/hooks/use-api-query"
import { routeQueryValue } from "@/lib/route-query"
import { getSessionId } from "@/lib/session"
import { ShopCategoryFilter } from "@/modules/public/components/shop-category-filter"
import { ShopOffers } from "@/modules/public/components/shop-offers"
import { ShopEngagement } from "@/modules/public/components/shop-engagement"
import { catalogPage, catalogSearch } from "@/modules/public/lib/catalog-query"

export function ShopPageContainer({ shopUserCode }: { shopUserCode: string }) {
  const searchParams = useSearchParams()
  const category = catalogSearch(routeQueryValue(searchParams, "category"))
  const page = catalogPage(routeQueryValue(searchParams, "page"))
  const query = useApiQuery(
    JSON.stringify(["shop", shopUserCode, category, page]),
    () => getShop(shopUserCode, category, page),
    { revalidateOnMount: false }
  )
  const sessionId = getSessionId()
  const [previous, setPrevious] = useState<{
    shopUserCode: string
    sessionId: string | null
    data: ShopResponse
  }>()

  if (query.data && previous?.data !== query.data) {
    setPrevious({ shopUserCode, sessionId, data: query.data })
  }

  // Keep the shop header in place while the requested product page loads.
  // A different shop, session or permanent error must not reuse that snapshot.
  const canRetainHeader =
    previous?.shopUserCode === shopUserCode &&
    previous.sessionId === sessionId &&
    !(
      query.error instanceof ApiError &&
      query.error.status >= 400 &&
      query.error.status < 500
    )
  const data = query.data ?? (canRetainHeader ? previous?.data : undefined)

  if (!data) return <QueryPlaceholder error={query.error} />

  const shopStats = [
    { icon: PackageIcon, value: data.shop.products_count, label: "Sản phẩm" },
    {
      icon: UsersIcon,
      value: data.shop.followers_count,
      label: "Người theo dõi",
    },
    { icon: HeartIcon, value: data.shop.likes_count, label: "Lượt yêu thích" },
    {
      icon: StarIcon,
      value:
        data.shop.satisfaction_rate === null
          ? "—"
          : `${data.shop.satisfaction_rate}%`,
      label: "Hài lòng",
    },
  ]

  return (
    <div className="min-w-0 space-y-10" data-catalog-content="ready">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink render={<Link href="/" />}>
              Trang chủ
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{data.shop.name}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <Card>
        <CardContent className="gap-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex min-w-0 items-start gap-3 sm:items-center sm:gap-4">
              <UserAvatar
                className="size-16 shrink-0 sm:size-20"
                name={data.shop.name}
                size="lg"
                src={data.shop.avatar_url}
              />
              <div className="min-w-0 flex-1 pb-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="min-w-0 font-heading text-2xl font-semibold wrap-anywhere sm:text-3xl">
                    {data.shop.name}
                  </h1>
                  <BadgeCheckIcon className="size-5 shrink-0 text-primary" />
                  <Badge variant="outline">
                    <span
                      className={
                        data.shop.is_online
                          ? "size-1.5 rounded-full bg-emerald-400"
                          : "size-1.5 rounded-full bg-muted-foreground/50"
                      }
                    />
                    {data.shop.is_online ? "Đang hoạt động" : "Ngoại tuyến"}
                  </Badge>
                </div>
                <p className="mt-1.5 flex items-start gap-1.5 text-sm text-muted-foreground">
                  <MapPinIcon className="mt-0.5 size-4 shrink-0" />{" "}
                  <span className="min-w-0 wrap-anywhere">
                    {data.shop.address || "Cửa hàng chưa cập nhật địa chỉ."}
                  </span>
                </p>
              </div>
            </div>
          </div>

          <Separator />

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {shopStats.map((stat) => (
              <StatCard
                key={stat.label}
                icon={<stat.icon />}
                value={stat.value}
                label={stat.label}
              />
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            <a
              className={buttonVariants({
                variant: "outline",
                size: "sm",
                className: "max-w-full min-w-0",
              })}
              href={`mailto:${data.shop.email}`}
              title={data.shop.email}
            >
              <MailIcon className="size-4" />
              <span className="min-w-0 truncate">{data.shop.email}</span>
            </a>
            <a
              className={buttonVariants({
                variant: "outline",
                size: "sm",
                className: "max-w-full min-w-0",
              })}
              href={`tel:${data.shop.phone_number}`}
            >
              <PhoneIcon className="size-4" />
              <span className="min-w-0 truncate">{data.shop.phone_number}</span>
            </a>
          </div>

          <ShopEngagement shop={data.shop} />
        </CardContent>
      </Card>

      <ShopOffers shopCode={shopUserCode} />

      <section
        id="san-pham"
        aria-labelledby="shop-products-heading"
        className="scroll-mt-32 space-y-5 sm:scroll-mt-20"
      >
        <div>
          <p className="mb-1 text-sm font-medium text-primary">
            Danh mục cửa hàng
          </p>
          <h2
            id="shop-products-heading"
            className="font-heading text-2xl font-semibold"
          >
            Sản phẩm đang bán
          </h2>
        </div>
        <ShopCategoryFilter
          categories={data.categories}
          products={query.data?.products}
          pagination={query.data?.product_pagination}
          activeCategory={category}
          error={query.error}
          shopUserCode={shopUserCode}
        />
      </section>
    </div>
  )
}
