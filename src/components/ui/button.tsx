import type { ReactNode } from "react"
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 cursor-pointer items-center justify-center rounded-lg border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-colors duration-150 outline-none select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-action text-action-foreground hover:bg-action-hover",
        outline:
          "border-input bg-card text-foreground hover:bg-muted aria-expanded:bg-muted",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-accent hover:text-accent-foreground aria-expanded:bg-accent aria-expanded:text-accent-foreground",
        ghost:
          "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground",
        destructive:
          "border-destructive/20 bg-destructive/5 text-destructive hover:bg-destructive hover:text-destructive-foreground focus-visible:outline-destructive",
        link: "text-primary underline-offset-4 hover:underline",
        navigation:
          "text-foreground hover:bg-muted aria-[current=page]:bg-accent aria-[current=page]:text-accent-foreground",
        quote: "flex-col items-start text-left text-inherit",
        filter:
          "rounded-full border-border text-foreground hover:bg-muted aria-pressed:border-primary/30 aria-pressed:bg-accent aria-pressed:text-accent-foreground",
      },
      size: {
        default:
          "h-10 gap-2 px-4 in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3",
        xs: "h-6 gap-1 rounded-[min(var(--radius-md),8px)] px-2 text-xs in-data-[slot=button-group]:rounded-md has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-9 gap-1.5 rounded-md px-3 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        compact:
          "h-10 gap-1 px-1.5 text-xs sm:gap-1.5 sm:px-3 sm:text-sm [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-11 gap-2 px-5 has-data-[icon=inline-end]:pr-4 has-data-[icon=inline-start]:pl-4",
        search: "h-10 w-10 gap-2 lg:w-auto lg:px-4",
        wrap: "h-auto min-h-10 max-w-full gap-2 px-3 py-2 wrap-anywhere whitespace-normal",
        thumbnail: "h-auto w-16 overflow-hidden p-1 sm:w-20",
        icon: "size-10",
        "icon-xs":
          "size-6 rounded-[min(var(--radius-md),8px)] in-data-[slot=button-group]:rounded-md [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-9 rounded-md in-data-[slot=button-group]:rounded-md",
        "icon-lg": "size-11",
      },
    },
    compoundVariants: [
      { variant: "filter", className: "rounded-full" },
      { variant: "quote", size: "wrap", className: "min-h-0 gap-1 p-0" },
    ],
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  startIcon,
  children,
  tooltip,
  title,
  ...props
}: ButtonPrimitive.Props &
  VariantProps<typeof buttonVariants> & {
    startIcon?: ReactNode
    tooltip?: string
  }) {
  const content = startIcon ? (
    <>
      <span aria-hidden="true" className="inline-flex">
        {startIcon}
      </span>
      {children}
    </>
  ) : (
    children
  )
  const button = (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      title={tooltip ? undefined : title}
      {...props}
    >
      {content}
    </ButtonPrimitive>
  )

  if (!tooltip) return button

  return (
    <Tooltip>
      <TooltipTrigger disabled={Boolean(props.disabled)} render={button} />
      <TooltipContent>{tooltip}</TooltipContent>
    </Tooltip>
  )
}

export { Button, buttonVariants }
