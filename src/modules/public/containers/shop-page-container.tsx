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
import { Typography } from "@/components/ui/typography"
import { Separator } from "@/components/ui/separator"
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
            <BreadcrumbLink render={<Link href="/shops" />}>
              Gian hàng
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem className="min-w-0">
            <BreadcrumbPage className="truncate">
              {data.shop.name}
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <Card>
        <CardContent className="gap-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex min-w-0 items-start gap-3 md:items-center md:gap-4">
              <UserAvatar
                name={data.shop.name}
                size="lg"
                src={data.shop.avatar_url}
              />
              <div className="min-w-0 space-y-2">
                <Typography as="h1" variant="page" className="wrap-anywhere">
                  {data.shop.name}
                </Typography>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant={data.shop.is_online ? "success" : "secondary"}
                  >
                    <BadgeCheckIcon aria-hidden="true" />
                    {data.shop.is_online ? "Đang hoạt động" : "Ngoại tuyến"}
                  </Badge>
                  {data.shop.address ? (
                    <Typography
                      variant="metadata"
                      tone="muted"
                      className="flex items-start gap-1"
                    >
                      <MapPinIcon
                        aria-hidden="true"
                        className="size-4 shrink-0"
                      />
                      <span className="min-w-0 wrap-anywhere">
                        {data.shop.address}
                      </span>
                    </Typography>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="flex min-w-0 flex-wrap gap-2 lg:max-w-md">
              {data.shop.email ? (
                <a
                  className={buttonVariants({
                    variant: "outline",
                    size: "sm",
                    className: "max-w-full min-w-0",
                  })}
                  href={`mailto:${data.shop.email}`}
                  title={data.shop.email}
                >
                  <MailIcon aria-hidden="true" />
                  <span className="min-w-0 truncate">{data.shop.email}</span>
                </a>
              ) : null}
              {data.shop.phone_number ? (
                <a
                  className={buttonVariants({
                    variant: "outline",
                    size: "sm",
                    className: "max-w-full min-w-0",
                  })}
                  href={`tel:${data.shop.phone_number}`}
                >
                  <PhoneIcon aria-hidden="true" />
                  <span className="min-w-0 truncate">
                    {data.shop.phone_number}
                  </span>
                </a>
              ) : null}
            </div>
          </div>

          <Separator />

          <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {shopStats.map(({ icon: Icon, label, value }) => (
              <div key={label} className="min-w-0 space-y-1">
                <Typography
                  as="dt"
                  variant="metadata"
                  tone="muted"
                  className="flex items-center gap-1.5"
                >
                  <Icon aria-hidden="true" className="size-4 shrink-0" />
                  {label}
                </Typography>
                <Typography as="dd" variant="store">
                  {typeof value === "number"
                    ? value.toLocaleString("vi-VN")
                    : value}
                </Typography>
              </div>
            ))}
          </dl>

          <ShopEngagement shop={data.shop} />
        </CardContent>
      </Card>

      <ShopOffers shopCode={shopUserCode} />

      <section
        id="san-pham"
        aria-labelledby="shop-products-heading"
        className="scroll-mt-36 space-y-4 md:scroll-mt-28"
      >
        <Typography as="h2" variant="section" id="shop-products-heading">
          Sản phẩm đang bán
        </Typography>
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
