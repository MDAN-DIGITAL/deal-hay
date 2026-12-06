"use client"

import Form from "next/form"
import { SearchIcon } from "lucide-react"
import { useFormStatus } from "react-dom"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { CATALOG_SEARCH_MAX_LENGTH } from "@/modules/public/lib/catalog-query"

function SearchSubmit({ compact }: { compact: boolean }) {
  const { pending } = useFormStatus()

  return (
    <Button
      type="submit"
      size={compact ? "search" : "default"}
      aria-busy={pending}
      disabled={pending}
      startIcon={pending ? <Spinner /> : <SearchIcon />}
    >
      <span className={compact ? "sr-only lg:not-sr-only" : undefined}>
        {pending ? "Đang tìm…" : "Tìm kiếm"}
      </span>
    </Button>
  )
}

export function CatalogSearchForm({
  action,
  search,
  label,
  placeholder,
  compact = false,
}: {
  action: string
  search: string
  label: string
  placeholder: string
  compact?: boolean
}) {
  return (
    <Form
      action={action}
      role="search"
      aria-label={label}
      className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] gap-2"
    >
      <Input
        autoComplete="off"
        aria-label={label}
        defaultValue={search}
        enterKeyHint="search"
        maxLength={CATALOG_SEARCH_MAX_LENGTH}
        name="q"
        placeholder={placeholder}
        startIcon={<SearchIcon />}
        type="search"
      />
      <SearchSubmit compact={compact} />
    </Form>
  )
}
