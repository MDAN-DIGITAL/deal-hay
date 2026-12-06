import type { ReactNode } from "react"

import { cn } from "@/lib/utils"
import { Typography } from "@/components/ui/typography"

export function PageHeading({
  title,
  description,
  eyebrow,
  actions,
  className,
}: {
  title: string
  description?: string
  eyebrow?: string
  actions?: ReactNode
  className?: string
}) {
  return (
    <div
      data-slot="page-heading"
      className={cn(
        "flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between",
        className
      )}
    >
      <div className="max-w-3xl min-w-0 space-y-2">
        {eyebrow ? <Typography variant="eyebrow">{eyebrow}</Typography> : null}
        <Typography as="h1" variant="page">
          {title}
        </Typography>
        {description ? (
          <Typography tone="muted" className="max-w-2xl">
            {description}
          </Typography>
        ) : null}
      </div>
      {actions ? (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {actions}
        </div>
      ) : null}
    </div>
  )
}
