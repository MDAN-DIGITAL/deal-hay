import sharp from "sharp"

import { env } from "@/config/env"
import { isPublicMediaAssetUrl } from "@/lib/public-media-url"

const MAX_SOURCE_BYTES = 1024 * 1024

function publicImageSource(asset: string | null): URL | null {
  if (!asset || !asset.startsWith("/") || asset.length > 2048) return null

  try {
    const source = new URL(asset, env.API_URL)
    if (
      source.pathname !== asset ||
      !isPublicMediaAssetUrl(source.href, env.API_URL)
    )
      return null

    const safeSegments = source.pathname.split("/").every((segment) => {
      const decoded = decodeURIComponent(segment)
      return (
        decoded !== "." && decoded !== ".." && !/[/\\%\p{Cc}]/u.test(decoded)
      )
    })
    return safeSegments ? source : null
  } catch {
    return null
  }
}

async function readImageBody(response: Response): Promise<Buffer | null> {
  if (!response.body) return null

  const reader = response.body.getReader()
  const chunks: Uint8Array[] = []
  let byteLength = 0
  while (true) {
    const { value, done } = await reader.read()
    if (done) return Buffer.concat(chunks, byteLength)

    byteLength += value.byteLength
    if (byteLength > MAX_SOURCE_BYTES) {
      await reader.cancel()
      return null
    }
    chunks.push(value)
  }
}

export async function GET(request: Request): Promise<Response> {
  const source = publicImageSource(
    new URL(request.url).searchParams.get("asset")
  )
  if (!source) return new Response(null, { status: 400 })

  try {
    const response = await fetch(source, {
      credentials: "omit",
      redirect: "error",
      signal: AbortSignal.timeout(5000),
    })
    const contentType = response.headers.get("content-type") ?? ""
    if (response.ok && /^image\/(?:jpeg|png|webp)(?:;|$)/i.test(contentType)) {
      const sourceImage = await readImageBody(response)
      if (sourceImage) {
        const image = await sharp(sourceImage, { limitInputPixels: 16_777_216 })
          .rotate()
          .resize(1200, 630, { fit: "contain", background: "white" })
          .flatten({ background: "white" })
          .jpeg({ quality: 82 })
          .toBuffer()

        return new Response(new Uint8Array(image), {
          headers: {
            "Content-Type": "image/jpeg",
            "Cache-Control": "public, max-age=3600, s-maxage=86400",
          },
        })
      }
    } else {
      await response.body?.cancel()
    }
  } catch {
    // A missing or unreadable catalog image still gets a preview.
  }

  return new Response(null, {
    status: 307,
    headers: { Location: "/dealhay-social.png", "Cache-Control": "no-store" },
  })
}
