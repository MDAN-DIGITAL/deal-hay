import "server-only"

import { cache } from "react"
import {
  API_UNAVAILABLE_MESSAGE,
  ApiError,
  publicApiFetch,
  type ApiRequestOptions,
} from "@/api/client"
import { catalogRoutes } from "@/api/catalog/routes"
import type {
  HomeCatalogRequest,
  HomeResponse,
  ProductResponse,
  PublicShopsResponse,
  ShopResponse,
} from "@/api/catalog/types"
import { env, parseApiUrl } from "@/config/env"
import { catalogCategorySlug } from "@/modules/public/lib/catalog-url"

export type PublicCatalogResult<T> =
  | { status: "ready"; data: T }
  | { status: "not-found" }
  | { status: "unavailable" }

export const PUBLIC_CATALOG_TIMEOUT_MS = 5000
export const PUBLIC_CATALOG_ERROR = API_UNAVAILABLE_MESSAGE

function publicCatalogOrigin() {
  const configured = process.env.API_SERVER_URL?.trim()
  if (configured) return parseApiUrl(configured)

  // Server-side public reads can reach Render directly. Browsers keep the
  // API domain used by CORS, cookies and authenticated requests.
  return env.API_URL === "https://api.dealhay.store/api"
    ? "https://deal-hay-api.onrender.com/api"
    : env.API_URL
}

export function fetchPublicCatalog(
  request: Pick<ApiRequestOptions, "path" | "searchParams">
): Promise<unknown> {
  return publicApiFetch(publicCatalogOrigin(), {
    ...request,
    signal: AbortSignal.timeout(PUBLIC_CATALOG_TIMEOUT_MS),
  })
}

function object(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}

function isHome(value: unknown): value is HomeResponse {
  return (
    object(value) &&
    Array.isArray(value.featuredShops) &&
    object(value.products) &&
    Array.isArray(value.products.data) &&
    typeof value.products.total === "number" &&
    Array.isArray(value.categories) &&
    object(value.filters) &&
    typeof value.filters.category === "string"
  )
}

function isShop(value: unknown): value is ShopResponse {
  return (
    object(value) &&
    object(value.shop) &&
    typeof value.shop.code === "string" &&
    typeof value.shop.name === "string" &&
    typeof value.shop.products_count === "number" &&
    object(value.shop.viewer) &&
    Array.isArray(value.products) &&
    object(value.product_pagination) &&
    typeof value.product_pagination.last_page === "number" &&
    Array.isArray(value.categories)
  )
}

function isShops(value: unknown): value is PublicShopsResponse {
  return (
    object(value) &&
    object(value.shops) &&
    Array.isArray(value.shops.data) &&
    typeof value.shops.last_page === "number" &&
    object(value.filters) &&
    typeof value.filters.q === "string"
  )
}

async function readPublicCatalog<T>(
  request: Pick<ApiRequestOptions, "path" | "searchParams">,
  valid: (value: unknown) => value is T
): Promise<PublicCatalogResult<T>> {
  try {
    const data = await fetchPublicCatalog(request)
    return valid(data) ? { status: "ready", data } : { status: "unavailable" }
  } catch (error) {
    return error instanceof ApiError && error.status === 404
      ? { status: "not-found" }
      : { status: "unavailable" }
  }
}

// React cache deduplicates metadata/page reads only within the current request.
export const getPublicShop = cache(
  (shopUserCode: string, category?: string, page?: string) =>
    readPublicCatalog(
      {
        path: catalogRoutes.shop(encodeURIComponent(shopUserCode)),
        searchParams: { category, page, shop_schema: 2 },
      },
      isShop
    )
)

export const getPublicShops = cache((q?: string, page?: string) =>
  readPublicCatalog(
    {
      path: catalogRoutes.shops,
      searchParams: { q, page, catalog_schema: 3 },
    },
    isShops
  )
)

export const getPublicCategory = cache(async (slug: string) => {
  const result = await readPublicCatalog(
    { path: catalogRoutes.categories },
    (value): value is { categories: Array<{ name: string }> } =>
      object(value) &&
      Array.isArray(value.categories) &&
      value.categories.every(
        (item) => object(item) && typeof item.name === "string"
      )
  )

  if (result.status !== "ready") return result

  const category = result.data.categories.find(
    ({ name }) => catalogCategorySlug(name) === slug
  )
  return category
    ? { status: "ready" as const, data: category }
    : { status: "not-found" as const }
})

export const getPublicHome = cache(
  ({
    category,
    categorySlug,
    page,
    q,
    sort,
    minPrice,
    maxPrice,
    inStock,
    onSale,
    liked,
  }: HomeCatalogRequest = {}) =>
    readPublicCatalog(
      {
        path: catalogRoutes.home,
        searchParams: {
          category,
          category_slug: categorySlug,
          page,
          q,
          sort: sort === "recommended" ? undefined : sort,
          min_price: minPrice,
          max_price: maxPrice,
          in_stock: inStock ? 1 : undefined,
          on_sale: onSale ? 1 : undefined,
          liked: liked ? 1 : undefined,
          catalog_schema: 5,
        },
      },
      isHome
    )
)

function isProduct(value: unknown): value is ProductResponse {
  return (
    object(value) &&
    object(value.shop) &&
    typeof value.shop.code === "string" &&
    typeof value.shop.name === "string" &&
    object(value.product) &&
    typeof value.product.id === "string" &&
    typeof value.product.slug === "string" &&
    typeof value.product.name === "string" &&
    typeof value.product.price === "number" &&
    Array.isArray(value.product.images) &&
    Array.isArray(value.product.variants) &&
    Array.isArray(value.product.options) &&
    Array.isArray(value.relatedProducts) &&
    Array.isArray(value.reviews) &&
    object(value.reviewSummary)
  )
}

export const getPublicProduct = cache(
  (shopUserCode: string, productSlug: string) =>
    readPublicCatalog(
      {
        path: catalogRoutes.product(
          encodeURIComponent(shopUserCode),
          encodeURIComponent(productSlug)
        ),
      },
      isProduct
    )
)
