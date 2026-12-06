import Link from "next/link"

import { MediaImage } from "@/components/media-image"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Typography } from "@/components/ui/typography"
import { formatCurrency } from "@/lib/format"
import { AddToCartButton } from "@/modules/cart/components/add-to-cart-button"
import { productPricing } from "@/modules/public/lib/product-pricing"
import type { PublicProductSummary } from "@/types/catalog"

const productImageSizes =
  "(min-width: 1440px) 256px, (min-width: 1024px) 24vw, (min-width: 768px) 32vw, 48vw"

export function ProductCard({
  product,
  href,
  eyebrow,
  showStock = false,
  priorityImage = false,
  cartShopCode,
  headingAs = "h3",
  imageSizes = productImageSizes,
}: {
  product: PublicProductSummary
  href: string
  eyebrow?: string
  showStock?: boolean
  priorityImage?: boolean
  cartShopCode?: string
  headingAs?: "h2" | "h3" | "h4"
  imageSizes?: string
}) {
  const { salePrice, originalPrice } = productPricing(product)
  const discountPercent =
    originalPrice && originalPrice > 0
      ? Math.round(((originalPrice - salePrice) / originalPrice) * 100)
      : 0

  return (
    <Card variant="product" className="h-full">
      <div className="relative">
        <Link href={href} tabIndex={-1} aria-hidden="true" className="block">
          <MediaImage
            alt=""
            fit="contain"
            className="aspect-square w-full"
            fallbackLabel="Chưa có ảnh"
            fetchPriority={priorityImage ? "high" : undefined}
            loading={priorityImage ? "eager" : undefined}
            sizes={imageSizes}
            src={product.image_url}
          />
        </Link>
        {discountPercent > 0 || product.label ? (
          <div className="pointer-events-none absolute inset-x-2 top-2 flex flex-wrap gap-1">
            {discountPercent > 0 ? (
              <Badge aria-label={`Giảm ${discountPercent}%`}>
                −{discountPercent}%
              </Badge>
            ) : null}
            {product.label ? (
              <Badge variant="secondary" className="max-w-full">
                <span className="truncate">{product.label}</span>
              </Badge>
            ) : null}
          </div>
        ) : null}
      </div>

      <CardContent>
        <Typography
          as={headingAs}
          variant="product"
          clamp={2}
          className="min-h-10 wrap-anywhere sm:min-h-12"
        >
          <Link href={href}>{product.name}</Link>
        </Typography>
        {eyebrow ? (
          <Typography variant="metadata" tone="muted" clamp={1}>
            {eyebrow}
          </Typography>
        ) : null}
        <div className="mt-auto min-w-0 space-y-1">
          <Typography variant="price" className="wrap-anywhere">
            <span className="sr-only">Giá bán </span>
            {formatCurrency(salePrice)}
          </Typography>
          {originalPrice !== null ? (
            <Typography variant="metadata" tone="muted">
              <span className="sr-only">Giá gốc </span>
              <s>{formatCurrency(originalPrice)}</s>
            </Typography>
          ) : null}
          {showStock || product.stock <= 0 ? (
            <Typography
              variant="metadata"
              tone={product.stock > 0 ? "muted" : "destructive"}
            >
              {product.stock > 0
                ? `Còn ${product.stock} sản phẩm`
                : "Tạm hết hàng"}
            </Typography>
          ) : null}
        </div>
      </CardContent>

      {cartShopCode ? (
        <CardFooter>
          <AddToCartButton
            shopCode={cartShopCode}
            productSlug={product.slug}
            productId={product.id}
            compact
            disabled={product.stock <= 0}
            size="compact"
            className="w-full"
          />
        </CardFooter>
      ) : null}
    </Card>
  )
}
