import type { NextConfig } from "next"

import { notificationMenuHref } from "./src/modules/notifications/lib/notification-menu-navigation"
import { publicMediaRemotePattern } from "./src/lib/public-media-url"

const publicMediaPattern = publicMediaRemotePattern(
  process.env.NEXT_PUBLIC_API_URL
)
const development = process.env.NODE_ENV !== "production"
const loopbackHost = {
  type: "header" as const,
  key: "host",
  value: "(?:localhost|127\\.0\\.0\\.1|\\[::1\\])(?::[0-9]+)?",
}
const baseContentSecurityPolicy = [
  "default-src 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  `script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com${development ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self' data:",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
]
const baseSecurityHeaders = [
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), geolocation=(), microphone=(), payment=(), usb=()",
  },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
]

function securityHeaders(loopback = false) {
  const enforceHttps = !development && !loopback
  const httpSources = development
    ? " http:"
    : loopback
      ? " http://localhost:* http://127.0.0.1:*"
      : ""
  const websocketSources = development
    ? " ws:"
    : loopback
      ? " ws://localhost:* ws://127.0.0.1:*"
      : ""

  const contentSecurityPolicy = [
    ...baseContentSecurityPolicy,
    `img-src 'self' data: blob: https:${httpSources}`,
    `connect-src 'self' https: wss:${httpSources}${websocketSources}`,
    `media-src 'self' blob: https:${httpSources}`,
    // Local production builds can be served over HTTP by next start.
    ...(enforceHttps ? ["upgrade-insecure-requests"] : []),
  ].join("; ")
  const headers = [
    { key: "Content-Security-Policy", value: contentSecurityPolicy },
    ...baseSecurityHeaders,
  ]

  if (enforceHttps) {
    headers.push({
      key: "Strict-Transport-Security",
      value: "max-age=63072000; includeSubDomains; preload",
    })
  }

  return headers
}

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: false,
  // Link preview crawlers need the final metadata in the initial head.
  htmlLimitedBots: /.*/,
  images: {
    remotePatterns: publicMediaPattern ? [publicMediaPattern] : [],
    qualities: [75],
    formats: ["image/webp"],
    minimumCacheTTL: 31 * 24 * 60 * 60,
    maximumRedirects: 0,
    maximumResponseBody: 64 * 1024,
    dangerouslyAllowLocalIP: process.env.NODE_ENV !== "production",
  },
  async redirects() {
    return [
      {
        source: "/notifications",
        destination: notificationMenuHref,
        permanent: false,
      },
    ]
  },
  async headers() {
    return [
      {
        source: "/:path*",
        ...(development ? {} : { missing: [loopbackHost] }),
        headers: securityHeaders(),
      },
      ...(development
        ? []
        : [
            {
              source: "/:path*",
              has: [loopbackHost],
              headers: securityHeaders(true),
            },
          ]),
      {
        source: "/notification-worker.js",
        headers: [
          {
            key: "Cache-Control",
            value: "no-cache, no-store, must-revalidate",
          },
          {
            key: "Content-Type",
            value: "application/javascript; charset=utf-8",
          },
          { key: "X-Content-Type-Options", value: "nosniff" },
          {
            key: "Content-Security-Policy",
            value:
              "default-src 'self'; script-src 'self'; connect-src 'self'; img-src 'self' https:",
          },
        ],
      },
    ]
  },
  experimental: {
    globalNotFound: true,
  },
}

export default nextConfig
