import * as React from "react"
import { cn } from "cn"

import { typographyVariants } from "@/components/ui/typography"

const cardVariants = {
  default:
    "gap-(--card-spacing) py-(--card-spacing) [--card-spacing:--spacing(4)] sm:[--card-spacing:--spacing(6)]",
  product:
    "h-full transition-colors hover:border-primary/40 focus-within:border-ring [--card-spacing:--spacing(3)]",
  hero: "gap-(--card-spacing) border-transparent bg-accent py-(--card-spacing) [--card-spacing:--spacing(4)] sm:[--card-spacing:--spacing(8)]",
}

function Card({
  className,
  size = "default",
  variant = "default",
  ...props
}: React.ComponentProps<"div"> & {
  size?: "default" | "sm"
  variant?: keyof typeof cardVariants
}) {
  return (
    <div
      data-slot="card"
      data-size={size}
      data-variant={variant}
      className={cn(
        "group/card flex min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-card text-sm text-card-foreground has-[>img:first-child]:pt-0 *:[img:first-child]:rounded-t-xl *:[img:last-child]:rounded-b-xl",
        cardVariants[variant],
        variant === "default" &&
          size === "sm" &&
          "sm:[--card-spacing:--spacing(4)]",
        className
      )}
      {...props}
    />
  )
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "group/card-header @container/card-header grid auto-rows-min items-start gap-1 rounded-t-xl px-(--card-spacing) has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-description]:grid-rows-[auto_auto] [.border-b]:pb-(--card-spacing)",
        className
      )}
      {...props}
    />
  )
}

function CardTitle({
  className,
  as = "div",
  variant = "default",
  ...props
}: React.ComponentProps<"div"> & {
  as?: "div" | "h1" | "h2" | "h3"
  variant?: "default" | "section"
}) {
  return React.createElement(as, {
    "data-slot": "card-title",
    className: cn(
      variant === "section"
        ? typographyVariants({ variant: "section" })
        : "font-heading text-base leading-snug font-semibold tracking-tight group-data-[size=sm]/card:text-sm",
      className
    ),
    ...props,
  })
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-description"
      className={cn("text-sm leading-6 text-muted-foreground", className)}
      {...props}
    />
  )
}

function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn(
        "col-start-2 row-span-2 row-start-1 self-start justify-self-end",
        className
      )}
      {...props}
    />
  )
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn(
        "flex flex-col gap-3 px-(--card-spacing) group-data-[variant=product]/card:flex-1 group-data-[variant=product]/card:gap-2 group-data-[variant=product]/card:py-3",
        className
      )}
      {...props}
    />
  )
}

function CardFooter({
  className,
  divided,
  ...props
}: React.ComponentProps<"div"> & { divided?: boolean }) {
  return (
    <div
      data-slot="card-footer"
      className={cn(
        "flex items-center rounded-b-xl px-(--card-spacing) group-data-[variant=product]/card:pb-3 [.border-t]:pt-(--card-spacing)",
        divided && "border-t",
        className
      )}
      {...props}
    />
  )
}

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
}
