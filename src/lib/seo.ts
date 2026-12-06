import type { Metadata } from "next"

import type { ProductResponse } from "@/api/catalog/types"
import { apiAssetUrl, env } from "@/config/env"
import { SITE_URL } from "@/config/site"
import { isPublicMediaAssetUrl } from "@/lib/public-media-url"
import { productPricing } from "@/modules/public/lib/product-pricing"
import { defaultProductVariant } from "@/modules/public/lib/variant-selection"

export const SITE_NAME = "Deal Hay"
export const SITE_ALTERNATE_NAME = "DealHay"
export const SITE_DESCRIPTION =
  "Khám phá sản phẩm, kết nối trực tiếp với cửa hàng uy tín và săn những deal hay mỗi ngày."

export function absoluteSiteUrl(path = "/"): string {
  return new URL(path, SITE_URL).href
}

export const BRAND_OPEN_GRAPH_IMAGE = absoluteSiteUrl("/dealhay-social.png")
export const BRAND_TWITTER_IMAGE = BRAND_OPEN_GRAPH_IMAGE

export function publicPageMetadata({
  path,
  title,
  description,
  image,
  imageAlt,
}: {
  path: string
  title: string
  description: string
  image?: string
  imageAlt?: string
}): Metadata {
  const canonical = absoluteSiteUrl(path)
  const socialTitle = `${title} | ${SITE_NAME}`
  const alt = imageAlt ?? title
  const shareImage =
    image && isPublicMediaAssetUrl(image, env.API_URL)
      ? new URL("/share-image.jpg", SITE_URL)
      : undefined
  if (shareImage && image) {
    shareImage.searchParams.set("asset", new URL(image).pathname)
  }
  const images = [
    ...(shareImage
      ? [
          {
            url: shareImage.href,
            alt,
            width: 1200,
            height: 630,
            type: "image/jpeg",
          },
        ]
      : image && image !== BRAND_OPEN_GRAPH_IMAGE
        ? [{ url: image, alt }]
        : []),
    {
      url: BRAND_OPEN_GRAPH_IMAGE,
      width: 1200,
      height: 630,
      type: "image/png",
      alt: SITE_NAME,
    },
  ]

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      type: "website",
      locale: "vi_VN",
      siteName: SITE_NAME,
      url: canonical,
      title: socialTitle,
      description,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: images.map(({ url, alt }) => ({ url, alt })),
    },
  }
}

export function shopPath(shopUserCode: string): string {
  return `/shops/${encodeURIComponent(shopUserCode)}`
}

export function productPath(shopUserCode: string, productSlug: string): string {
  return `${shopPath(shopUserCode)}/products/${encodeURIComponent(productSlug)}`
}

export function seoImageUrl(value: string | null | undefined): string | null {
  const normalized = apiAssetUrl(value?.trim())
  if (!normalized) return null

  try {
    const url = new URL(normalized)
    const hasPublicPhotoQuery =
      url.protocol === "https:" &&
      !url.port &&
      ((url.hostname === "images.pexels.com" &&
        url.pathname.startsWith("/photos/")) ||
        (url.hostname === "images.unsplash.com" &&
          url.pathname.startsWith("/photo-"))) &&
      Array.from(url.searchParams.keys()).every((parameter) =>
        ["auto", "crop", "cs", "fit", "h", "q", "w"].includes(parameter)
      )
    return ["http:", "https:"].includes(url.protocol) &&
      !url.username &&
      !url.password &&
      (!url.search || hasPublicPhotoQuery) &&
      !url.hash
      ? url.href
      : null
  } catch {
    return null
  }
}

export function siteStructuredData() {
  const home = absoluteSiteUrl()
  const logo = absoluteSiteUrl("/dealhay-logo.svg")
  const organizationId = `${home}#organization`

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${home}#website`,
        url: home,
        name: SITE_NAME,
        alternateName: SITE_ALTERNATE_NAME,
        description: SITE_DESCRIPTION,
        inLanguage: "vi-VN",
        publisher: { "@id": organizationId },
      },
      {
        "@type": "OnlineStore",
        "@id": organizationId,
        url: home,
        name: SITE_NAME,
        alternateName: SITE_ALTERNATE_NAME,
        description: SITE_DESCRIPTION,
        logo: {
          "@type": "ImageObject",
          url: logo,
          contentUrl: logo,
          width: 512,
          height: 512,
          caption: SITE_NAME,
        },
      },
    ],
  }
}

export function productStructuredData(
  data: ProductResponse,
  canonicalUrl: string
) {
  const { product, shop } = data
  const shopUrl = absoluteSiteUrl(shopPath(shop.code))
  const selectedVariant = defaultProductVariant(product.variants)
  const { salePrice } = productPricing(product, selectedVariant)
  const inStock = selectedVariant
    ? selectedVariant.stock > 0
    : !product.has_variants && product.stock > 0
  const images = Array.from(
    new Set(
      [product.image_url, ...product.images.map((image) => image.image_url)]
        .map(seoImageUrl)
        .filter((image): image is string => image !== null)
    )
  )
  const productNode: Record<string, unknown> = {
    "@type": "Product",
    "@id": `${canonicalUrl}#product`,
    url: canonicalUrl,
    name: product.name,
    category: product.category,
  }
  if (Number.isFinite(salePrice) && salePrice > 0) {
    productNode.offers = {
      "@type": "Offer",
      url: canonicalUrl,
      price: salePrice,
      priceCurrency: "VND",
      availability: inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      seller: {
        "@type": "Organization",
        name: shop.name,
        url: shopUrl,
      },
    }
  }
  const description = product.description?.trim().replace(/\s+/g, " ")
  if (description) productNode.description = description
  const sku = selectedVariant?.sku?.trim() || product.sku?.trim()
  if (sku) productNode.sku = sku
  if (images.length > 0) productNode.image = images

  return {
    "@context": "https://schema.org",
    "@graph": [
      productNode,
      {
        "@type": "BreadcrumbList",
        "@id": `${canonicalUrl}#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Trang chủ",
            item: absoluteSiteUrl(),
          },
          {
            "@type": "ListItem",
            position: 2,
            name: shop.name,
            item: shopUrl,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: product.name,
            item: canonicalUrl,
          },
        ],
      },
    ],
  }
}

export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c")
}
