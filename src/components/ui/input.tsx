import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { cn } from "cn"

function Input({
  className,
  startIcon,
  type,
  variant = "default",
  ...props
}: React.ComponentProps<"input"> & {
  startIcon?: React.ReactNode
  variant?: "default" | "quantity"
}) {
  const input = (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "h-10 w-full min-w-0 rounded-lg border border-input bg-card px-3 py-2 text-base transition-[border-color,box-shadow] duration-150 outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20 md:text-sm md:pointer-coarse:text-base",
        startIcon && "pl-9",
        variant === "quantity" &&
          "appearance-textfield w-16 text-center tabular-nums [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
        className
      )}
      {...props}
    />
  )

  if (!startIcon) return input

  return (
    <div className="relative w-full min-w-0">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-3 z-10 flex items-center text-muted-foreground [&>svg]:size-4"
      >
        {startIcon}
      </span>
      {input}
    </div>
  )
}

export { Input }
