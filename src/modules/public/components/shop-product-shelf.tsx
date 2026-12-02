"use client"

import Link from "next/link"
import {
  ArrowRightIcon,
  MapPinIcon,
  PackageIcon,
  ThumbsUpIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"
import { UserAvatar } from "@/components/user-avatar"
import { ProductCard } from "@/modules/public/components/product-card"
import type { FeaturedShop, PublicProductSummary } from "@/types/catalog"

type ShopProductShelfProps = {
  shop: FeaturedShop & { products: PublicProductSummary[] }
  priorityImage?: boolean
}

export function ShopProductShelf({
  shop,
  priorityImage = false,
}: ShopProductShelfProps) {
  const href = `/shops/${encodeURIComponent(shop.code)}`

  return (
    <Card size="sm" className="gap-4">
      <CardHeader className="gap-3 border-b sm:flex sm:items-start sm:justify-between sm:gap-5">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <Link
            href={href}
            tabIndex={-1}
            aria-hidden="true"
            className="shrink-0"
          >
            <UserAvatar
              name={shop.name}
              src={shop.avatar_url}
              className="size-11"
            />
          </Link>
          <div className="min-w-0 flex-1">
            <h3 className="text-base leading-snug font-semibold wrap-anywhere">
              <Link href={href} className="hover:text-primary hover:underline">
                {shop.name}
              </Link>
            </h3>
            <div className="mt-2 flex min-w-0 flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
              {shop.address ? (
                <span className="flex min-w-0 basis-full items-start gap-1.5">
                  <MapPinIcon
                    aria-hidden="true"
                    className="mt-0.5 size-3.5 shrink-0"
                  />
                  <span className="line-clamp-1 wrap-anywhere">
                    {shop.address}
                  </span>
                </span>
              ) : null}
              <span className="flex min-w-0 items-center gap-1.5">
                <PackageIcon aria-hidden="true" className="size-3.5 shrink-0" />
                <span className="wrap-anywhere">
                  {shop.products_count.toLocaleString("vi-VN")} sản phẩm
                </span>
              </span>
              {shop.satisfaction_rate != null ? (
                <span className="flex min-w-0 items-center gap-1.5">
                  <ThumbsUpIcon
                    aria-hidden="true"
                    className="size-3.5 shrink-0"
                  />
                  <span className="wrap-anywhere">
                    {shop.satisfaction_rate}% hài lòng
                  </span>
                </span>
              ) : null}
            </div>
          </div>
        </div>
        <Button
          nativeButton={false}
          render={<Link href={`${href}#san-pham`} />}
          variant="outline"
          className="w-full text-primary sm:w-auto"
          aria-label={`Xem thêm sản phẩm từ ${shop.name}`}
        >
          Xem thêm sản phẩm
          <ArrowRightIcon aria-hidden="true" />
        </Button>
      </CardHeader>
      <CardContent className="min-w-0">
        <Carousel
          aria-label={`Sản phẩm của ${shop.name}`}
          className="min-w-0"
          opts={{
            align: "start",
            slidesToScroll: "auto",
            breakpoints: {
              "(prefers-reduced-motion: reduce)": { duration: 0 },
            },
          }}
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-muted-foreground">
              {shop.products.length.toLocaleString("vi-VN")} sản phẩm gợi ý
              <span aria-hidden="true" className="sm:hidden">
                {" · Vuốt để xem thêm"}
              </span>
            </p>
            <div
              role="group"
              aria-label={`Duyệt sản phẩm của ${shop.name}`}
              className="flex items-center gap-2"
            >
              <CarouselPrevious
                type="button"
                size="icon"
                className="static m-0"
                aria-label={`Sản phẩm trước của ${shop.name}`}
              />
              <CarouselNext
                type="button"
                size="icon"
                className="static m-0"
                aria-label={`Sản phẩm tiếp theo của ${shop.name}`}
              />
            </div>
          </div>
          <CarouselContent
            className="-ml-3 touch-pan-y touch-pinch-zoom py-1"
            onDragStart={(event) => event.preventDefault()}
          >
            {shop.products.map((product, index) => (
              <CarouselItem
                key={product.id}
                aria-label={`Sản phẩm ${index + 1} / ${shop.products.length}`}
                className="basis-[72%] pl-3 sm:basis-1/2 md:basis-1/3 lg:basis-1/4 [&>div]:h-full"
              >
                <ProductCard
                  product={product}
                  href={`${href}/products/${encodeURIComponent(product.slug)}`}
                  layout="grid"
                  cartShopCode={shop.code}
                  headingAs="h4"
                  priorityImage={priorityImage && index === 0}
                />
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>
      </CardContent>
    </Card>
  )
}
