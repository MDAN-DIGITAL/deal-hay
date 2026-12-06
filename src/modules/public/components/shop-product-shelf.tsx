"use client"

import Link from "next/link"
import {
  ArrowRightIcon,
  MapPinIcon,
  PackageIcon,
  ThumbsUpIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"
import { Typography } from "@/components/ui/typography"
import { UserAvatar } from "@/components/user-avatar"
import { ProductCard } from "@/modules/public/components/product-card"
import type { FeaturedShop, PublicProductSummary } from "@/types/catalog"

export function ShopProductShelf({
  shop,
  priorityImage = false,
}: {
  shop: FeaturedShop & { products: PublicProductSummary[] }
  priorityImage?: boolean
}) {
  const href = `/shops/${encodeURIComponent(shop.code)}`

  return (
    <section aria-label={shop.name} className="min-w-0 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <UserAvatar name={shop.name} size="lg" src={shop.avatar_url} />
          <div className="min-w-0 space-y-1">
            <Typography as="h3" variant="store" className="wrap-anywhere">
              <Link href={href}>{shop.name}</Link>
            </Typography>
            <div className="flex flex-wrap gap-x-4 gap-y-1">
              {shop.address ? (
                <Typography
                  variant="metadata"
                  tone="muted"
                  className="flex items-center gap-1"
                >
                  <MapPinIcon
                    aria-hidden="true"
                    className="size-3.5 shrink-0"
                  />
                  <span className="min-w-0 wrap-anywhere">{shop.address}</span>
                </Typography>
              ) : null}
              <Typography
                variant="metadata"
                tone="muted"
                className="flex items-center gap-1"
              >
                <PackageIcon aria-hidden="true" className="size-3.5 shrink-0" />
                {shop.products_count.toLocaleString("vi-VN")} sản phẩm
              </Typography>
              {shop.satisfaction_rate != null ? (
                <Typography
                  variant="metadata"
                  tone="muted"
                  className="flex items-center gap-1"
                >
                  <ThumbsUpIcon
                    aria-hidden="true"
                    className="size-3.5 shrink-0"
                  />
                  {shop.satisfaction_rate}% hài lòng
                </Typography>
              ) : null}
            </div>
          </div>
        </div>
        <Button
          nativeButton={false}
          render={<Link href={`${href}#san-pham`} />}
          variant="outline"
          aria-label={`Xem gian hàng ${shop.name}`}
        >
          Xem gian hàng
          <ArrowRightIcon aria-hidden="true" />
        </Button>
      </div>

      {shop.products.length > 0 ? (
        <Carousel
          aria-label={`Sản phẩm của ${shop.name}`}
          opts={{
            align: "start",
            slidesToScroll: "auto",
            breakpoints: {
              "(prefers-reduced-motion: reduce)": { duration: 0 },
            },
          }}
        >
          <div
            className="mb-2 flex justify-end gap-2"
            role="group"
            aria-label={`Duyệt sản phẩm của ${shop.name}`}
          >
            <CarouselPrevious
              type="button"
              className="static"
              aria-label={`Sản phẩm trước của ${shop.name}`}
            />
            <CarouselNext
              type="button"
              className="static"
              aria-label={`Sản phẩm tiếp theo của ${shop.name}`}
            />
          </div>
          <CarouselContent
            className="touch-pan-y touch-pinch-zoom py-1"
            onDragStart={(event) => event.preventDefault()}
          >
            {shop.products.map((product, index) => (
              <CarouselItem
                key={product.id}
                aria-label={`Sản phẩm ${index + 1} / ${shop.products.length}`}
                className="basis-1/2 md:basis-1/3 lg:basis-1/4 desktop:basis-1/5"
              >
                <ProductCard
                  product={product}
                  href={`${href}/products/${encodeURIComponent(product.slug)}`}
                  cartShopCode={shop.code}
                  headingAs="h4"
                  priorityImage={priorityImage && index === 0}
                />
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>
      ) : null}
    </section>
  )
}
