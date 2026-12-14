"use client"

import { Autocomplete as AutocompletePrimitive } from "@base-ui/react/autocomplete"
import { cn } from "cn"
import type { ReactNode } from "react"

import { Input } from "@/components/ui/input"

const Autocomplete = AutocompletePrimitive.Root
const AutocompleteList = AutocompletePrimitive.List
const AutocompleteStatus = AutocompletePrimitive.Status

function AutocompleteInput({
  startIcon,
  ...props
}: Omit<AutocompletePrimitive.Input.Props, "render"> & {
  startIcon?: ReactNode
}) {
  return (
    <AutocompletePrimitive.Input
      data-slot="autocomplete-input"
      render={<Input startIcon={startIcon} />}
      {...props}
    />
  )
}

function AutocompleteContent({
  anchor,
  className,
  ...props
}: AutocompletePrimitive.Popup.Props &
  Pick<AutocompletePrimitive.Positioner.Props, "anchor">) {
  return (
    <AutocompletePrimitive.Portal>
      <AutocompletePrimitive.Positioner
        align="start"
        anchor={anchor}
        className="isolate z-50 data-anchor-hidden:invisible"
        collisionPadding={12}
        sideOffset={4}
      >
        <AutocompletePrimitive.Popup
          data-slot="autocomplete-content"
          className={cn(
            "max-h-[min(24rem,var(--available-height))] w-(--anchor-width) max-w-(--available-width) overflow-x-hidden overflow-y-auto overscroll-contain rounded-xl border border-border bg-popover p-1 text-popover-foreground shadow-md outline-none",
            className
          )}
          {...props}
        />
      </AutocompletePrimitive.Positioner>
    </AutocompletePrimitive.Portal>
  )
}

function AutocompleteItem({
  className,
  ...props
}: AutocompletePrimitive.Item.Props) {
  return (
    <AutocompletePrimitive.Item
      data-slot="autocomplete-item"
      className={cn(
        "flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm outline-none select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

export {
  Autocomplete,
  AutocompleteContent,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
  AutocompleteStatus,
}
