import type { ReactNode } from "react"
import Image from "next/image"

import { Brand } from "@/components/ui/brand"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Surface } from "@/components/ui/surface"
import { Typography } from "@/components/ui/typography"
import { cn } from "@/lib/utils"

export function AuthShell({
  title,
  description,
  showMarketplace = false,
  children,
}: {
  title: string
  description: string
  showMarketplace?: boolean
  children: ReactNode
}) {
  return (
    <div
      className={cn(
        "mx-auto grid w-full gap-8 py-4 sm:py-8",
        showMarketplace
          ? "max-w-5xl lg:grid-cols-2 lg:items-center"
          : "max-w-lg"
      )}
    >
      {showMarketplace ? (
        <Surface
          variant="muted"
          padding="lg"
          className="hidden lg:flex lg:flex-col lg:gap-8"
        >
          <div className="space-y-4">
            <Brand />
            <Typography as="p" variant="hero">
              Khám phá các gian hàng trên DealHay
            </Typography>
            <Typography variant="body" tone="muted">
              Tìm sản phẩm, theo dõi gian hàng và trao đổi trực tiếp với người
              bán.
            </Typography>
          </div>
          <Image
            alt=""
            className="h-auto w-full"
            height={448}
            sizes="(min-width: 1024px) 450px, 1px"
            src="/dealhay-banner-shops.webp"
            width={896}
          />
        </Surface>
      ) : null}
      <section
        aria-labelledby="auth-heading"
        className="mx-auto w-full max-w-lg"
      >
        <Card>
          <CardHeader>
            <Typography id="auth-heading" as="h1" variant="page">
              {title}
            </Typography>
            <Typography variant="body" tone="muted">
              {description}
            </Typography>
          </CardHeader>
          <CardContent className="gap-4">{children}</CardContent>
        </Card>
      </section>
    </div>
  )
}
