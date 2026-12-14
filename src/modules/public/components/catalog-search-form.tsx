"use client"

import Form from "next/form"
import Link from "next/link"
import { PackageIcon, SearchIcon, StoreIcon } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { useFormStatus } from "react-dom"

import {
  getProductSuggestions,
  getShopSuggestions,
} from "@/api/catalog/queries"
import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
  AutocompleteStatus,
} from "@/components/ui/autocomplete"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { Typography } from "@/components/ui/typography"
import { formatCurrency } from "@/lib/format"
import { productPath, shopPath } from "@/lib/seo"
import {
  CATALOG_SEARCH_MAX_LENGTH,
  catalogSearch,
} from "@/modules/public/lib/catalog-query"

const SUGGESTION_LIMIT = 5
const SUGGESTION_DELAY_MS = 250

type SearchSuggestion = {
  href: string
  label: string
  detail: string
  price?: number
}

const emptySuggestions: SearchSuggestion[] = []

async function loadSuggestions({
  q,
  categorySlug,
  shopSearch,
  signal,
}: {
  q: string
  categorySlug?: string
  shopSearch: boolean
  signal: AbortSignal
}): Promise<SearchSuggestion[]> {
  if (shopSearch) {
    const shops = await getShopSuggestions(q, signal)
    return shops.slice(0, SUGGESTION_LIMIT).map((shop) => ({
      href: shopPath(shop.code),
      label: shop.name,
      detail: shop.code,
    }))
  }

  const products = await getProductSuggestions(q, categorySlug, signal)
  const phrase = q.toLocaleLowerCase("vi").normalize()
  const matchesName = (name: string) =>
    Number(name.toLocaleLowerCase("vi").normalize().includes(phrase))

  return products
    .toSorted((a, b) => matchesName(b.name) - matchesName(a.name))
    .slice(0, SUGGESTION_LIMIT)
    .map((product) => ({
      href: productPath(product.shop.code, product.slug),
      label: product.name,
      detail: product.shop.name,
      price: product.display_price ?? product.price,
    }))
}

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
  categorySlug,
}: {
  action: string
  search: string
  label: string
  placeholder: string
  compact?: boolean
  categorySlug?: string
}) {
  const formRef = useRef<HTMLFormElement>(null)
  const [input, setInput] = useState(search)
  const [open, setOpen] = useState(false)
  const [response, setResponse] = useState<{
    query: string
    items: SearchSuggestion[] | null
  } | null>(null)
  const query = catalogSearch(input) ?? ""
  const suggestionQuery = open && query.length >= 2 ? query : undefined
  const shopSearch = action === "/shops"
  const result = response?.query === query ? response : null
  const suggestions = result?.items ?? emptySuggestions
  const loading = result === null
  const message = loading
    ? "Đang tìm gợi ý…"
    : result.items === null
      ? "Chưa tải được gợi ý. Bạn vẫn có thể tìm kiếm."
      : suggestions.length === 0
        ? "Không có gợi ý phù hợp."
        : null
  const SuggestionIcon = shopSearch ? StoreIcon : PackageIcon

  useEffect(() => {
    if (!suggestionQuery) return

    const controller = new AbortController()
    const timeout = window.setTimeout(async () => {
      const { signal } = controller
      const items = await loadSuggestions({
        q: suggestionQuery,
        categorySlug,
        shopSearch,
        signal,
      }).catch(() => null)

      if (!signal.aborted) {
        setResponse({ query: suggestionQuery, items })
      }
    }, SUGGESTION_DELAY_MS)

    return () => {
      window.clearTimeout(timeout)
      controller.abort()
    }
  }, [categorySlug, shopSearch, suggestionQuery])

  return (
    <Form
      ref={formRef}
      action={action}
      role="search"
      aria-label={label}
      className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] gap-2"
      onSubmit={() => setOpen(false)}
    >
      <Autocomplete
        filter={null}
        items={suggestions}
        itemToStringValue={(item) => item.label}
        open={Boolean(suggestionQuery)}
        openOnInputClick={query.length >= 2}
        onOpenChange={setOpen}
        onValueChange={setInput}
        value={input}
      >
        <AutocompleteInput
          autoComplete="off"
          aria-label={label}
          enterKeyHint="search"
          maxLength={CATALOG_SEARCH_MAX_LENGTH}
          name="q"
          placeholder={placeholder}
          startIcon={<SearchIcon />}
          type="search"
        />
        <AutocompleteStatus className="sr-only">
          {suggestionQuery
            ? (message ?? `${suggestions.length} gợi ý tìm kiếm.`)
            : ""}
        </AutocompleteStatus>
        <AutocompleteContent anchor={formRef} aria-busy={loading}>
          {message ? (
            <Typography
              variant="metadata"
              tone="muted"
              className="flex min-h-11 items-center gap-2 px-3 py-2"
            >
              {loading ? <Spinner aria-hidden="true" /> : null}
              {message}
            </Typography>
          ) : null}
          <AutocompleteList aria-label="Gợi ý tìm kiếm">
            {(suggestion: SearchSuggestion) => (
              <AutocompleteItem
                key={suggestion.href}
                value={suggestion}
                render={
                  <Link
                    href={suggestion.href}
                    prefetch={false}
                    tabIndex={-1}
                    onNavigate={() => setOpen(false)}
                  />
                }
              >
                <SuggestionIcon aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <Typography variant="product" clamp={2}>
                    {suggestion.label}
                  </Typography>
                  <Typography variant="metadata" tone="muted" clamp={1}>
                    {suggestion.detail}
                  </Typography>
                </div>
                {suggestion.price !== undefined ? (
                  <Typography
                    variant="metadata"
                    tone="primary"
                    className="shrink-0"
                  >
                    {formatCurrency(suggestion.price)}
                  </Typography>
                ) : null}
              </AutocompleteItem>
            )}
          </AutocompleteList>
        </AutocompleteContent>
      </Autocomplete>
      <SearchSubmit compact={compact} />
    </Form>
  )
}
