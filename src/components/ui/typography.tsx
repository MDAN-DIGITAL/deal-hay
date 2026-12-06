import { createElement, type ComponentProps } from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const typographyVariants = cva("", {
  variants: {
    variant: {
      hero: "font-heading text-[2rem] leading-tight font-bold tracking-tight text-balance sm:text-[2.5rem]",
      page: "font-heading text-[1.75rem] leading-tight font-bold tracking-tight text-balance sm:text-[2rem]",
      section:
        "font-heading text-[1.375rem] leading-snug font-semibold tracking-tight text-balance sm:text-2xl",
      store: "text-lg leading-snug font-semibold wrap-anywhere",
      product:
        "text-sm leading-5 font-medium wrap-anywhere sm:text-base sm:leading-6",
      price:
        "text-lg leading-snug font-bold wrap-anywhere text-primary tabular-nums sm:text-[1.375rem]",
      body: "text-sm leading-relaxed sm:text-base",
      metadata: "text-xs leading-relaxed sm:text-[0.8125rem]",
      eyebrow:
        "text-xs leading-5 font-semibold tracking-wide text-primary uppercase",
    },
    tone: {
      default: "",
      muted: "text-muted-foreground",
      primary: "text-primary",
      destructive: "text-destructive",
      success: "text-success",
    },
    clamp: { 1: "line-clamp-1", 2: "line-clamp-2" },
  },
  defaultVariants: { variant: "body" },
})

type TypographyTag =
  "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "p" | "div" | "span" | "dt" | "dd"

function Typography<T extends TypographyTag = "p">({
  as,
  variant,
  tone,
  clamp,
  className,
  ...props
}: ComponentProps<T> &
  VariantProps<typeof typographyVariants> & {
    as?: T
    clamp?: 1 | 2
  }) {
  return createElement(as ?? "p", {
    "data-slot": "typography",
    className: cn(typographyVariants({ variant, tone, clamp }), className),
    ...props,
  })
}

export { Typography, typographyVariants }
