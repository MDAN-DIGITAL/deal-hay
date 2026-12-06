import type { Metadata } from "next"
import { notFound, redirect } from "next/navigation"

import { getPublicProduct } from "@/api/catalog/server"
import {
  absoluteSiteUrl,
  productPath,
  productStructuredData,
  publicPageMetadata,
  seoImageUrl,
  serializeJsonLd,
  SITE_NAME,
} from "@/lib/seo"
import { ProductPageContainer } from "@/modules/public/containers/product-page-container"
import {
  normalizeShopCouponCode,
  productCheckoutHref,
} from "@/modules/public/lib/product-checkout"

type ProductPageProps = {
  params: Promise<{ shopUserCode: string; productSlug: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { shopUserCode, productSlug } = await params
  const result = await getPublicProduct(shopUserCode, productSlug)
  if (result.status === "not-found") notFound()
  if (result.status !== "ready") {
    return publicPageMetadata({
      path: productPath(shopUserCode, productSlug),
      title: "Chi tiết sản phẩm",
      description: "Xem thông tin sản phẩm và cửa hàng đang bán trên Deal Hay.",
    })
  }

  const { shop, product } = result.data
  const description =
    product.description?.replace(/\s+/g, " ").trim().slice(0, 160) ||
    `Xem ${product.name} tại cửa hàng ${shop.name} trên ${SITE_NAME}.`
  const image = [
    product.image_url,
    ...product.images.map((item) => item.image_url),
  ]
    .map(seoImageUrl)
    .find((url) => url !== null)

  return publicPageMetadata({
    path: productPath(shop.code, product.slug),
    title: product.name,
    description,
    image,
    imageAlt: product.name,
  })
}

export default async function ProductPage({
  params,
  searchParams,
}: ProductPageProps) {
  const [{ shopUserCode, productSlug }, query] = await Promise.all([
    params,
    searchParams,
  ])
  const variantId =
    typeof query.variant_id === "string" ? query.variant_id : undefined
  const shopCouponCode = normalizeShopCouponCode(query.shop_coupon_code)
  if (
    typeof query.discount_code === "string" &&
    query.discount_code.length > 0 &&
    query.discount_code.length <= 80
  ) {
    redirect(
      productCheckoutHref(shopUserCode, productSlug, {
        variantId,
        discountCode: query.discount_code,
        shopCouponCode,
      })
    )
  }

  const result = await getPublicProduct(shopUserCode, productSlug)
  if (result.status === "not-found") notFound()
  const initialData = result.status === "ready" ? result.data : undefined
  const structuredData =
    initialData && !variantId
      ? productStructuredData(
          initialData,
          absoluteSiteUrl(
            productPath(initialData.shop.code, initialData.product.slug)
          )
        )
      : null

  return (
    <>
      {structuredData ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: serializeJsonLd(structuredData),
          }}
        />
      ) : null}
      <ProductPageContainer
        key={JSON.stringify([shopUserCode, productSlug, variantId])}
        shopUserCode={shopUserCode}
        productSlug={productSlug}
        initialData={initialData}
        initialShopCouponCode={shopCouponCode}
        initialVariantId={variantId}
      />
    </>
  )
}
