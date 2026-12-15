import { z } from "zod"

import { catalogRoutes } from "@/api/catalog/routes"
import { fetchPublicCatalog } from "@/api/catalog/server"
import { absoluteSiteUrl, productPath, shopPath } from "@/lib/seo"
import { catalogCategorySlug } from "@/modules/public/lib/catalog-url"

const MAX_URLS = 50_000
const MAX_XML_SIZE = 50 * 1024 * 1024
const XML_START = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`
const XML_END = "</urlset>\n"
const xmlEncoder = new TextEncoder()
const catalogSitemap = z.object({
  categories: z.array(z.string()).max(MAX_URLS),
  shops: z.array(z.string()).max(MAX_URLS),
  products: z
    .array(z.object({ shop_code: z.string(), slug: z.string() }))
    .max(MAX_URLS),
})

function validPathSegment(segment: string): boolean {
  return (
    segment.trim() === segment &&
    segment.length > 0 &&
    segment !== "." &&
    segment !== ".." &&
    !/[/\\?#]/.test(segment) &&
    segment.isWellFormed()
  )
}

function renderSitemap(paths: Set<string>): string {
  const entries: string[] = []
  let size = xmlEncoder.encode(XML_START + XML_END).byteLength

  for (const path of paths) {
    if (entries.length >= MAX_URLS) break
    const url = absoluteSiteUrl(path)
    if (url.length >= 2048) continue

    const location = url
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&apos;")
    const entry = `  <url><loc>${location}</loc></url>\n`
    size += xmlEncoder.encode(entry).byteLength
    if (size > MAX_XML_SIZE) break

    entries.push(entry)
  }

  return XML_START + entries.join("") + XML_END
}

export async function GET(): Promise<Response> {
  try {
    const catalog = catalogSitemap.parse(
      await fetchPublicCatalog({ path: catalogRoutes.sitemap })
    )

    const paths = new Set(["/", "/shops", "/privacy", "/terms"])
    for (const category of catalog.categories) {
      const slug = catalogCategorySlug(category)
      if (slug) paths.add(`/categories/${slug}`)
    }
    for (const code of catalog.shops) {
      if (validPathSegment(code)) paths.add(shopPath(code))
    }
    for (const { shop_code, slug } of catalog.products) {
      if (validPathSegment(shop_code) && validPathSegment(slug)) {
        paths.add(productPath(shop_code, slug))
      }
    }

    return new Response(renderSitemap(paths), {
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        "Cache-Control":
          "public, max-age=0, s-maxage=60, stale-while-revalidate=300",
      },
    })
  } catch {
    return new Response("Sitemap is temporarily unavailable.", {
      status: 503,
      headers: { "Cache-Control": "no-store", "Retry-After": "60" },
    })
  }
}
