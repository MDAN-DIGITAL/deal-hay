type SiteEnvironment = {
  NEXT_PUBLIC_SITE_URL?: string
}

function parseOrigin(value: string | undefined): URL | null {
  if (!value?.trim()) return null
  try {
    const url = new URL(value.trim())
    if (
      !["http:", "https:"].includes(url.protocol) ||
      url.username ||
      url.password ||
      url.pathname !== "/" ||
      url.search ||
      url.hash
    )
      return null
    return new URL(url.origin)
  } catch {
    return null
  }
}

/** Canonical URLs always use a validated origin, never a request Host header. */
export function resolveSiteUrl(environment: SiteEnvironment): URL {
  return (
    parseOrigin(environment.NEXT_PUBLIC_SITE_URL) ??
    new URL("https://dealhay.store")
  )
}

export const SITE_URL = resolveSiteUrl({
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
})
