"use client"

import {
  Suspense,
  type ReactNode,
  use,
  useCallback,
  useEffect,
  useRef,
  useState,
  useTransition,
} from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowUpDownIcon,
  ArrowRightIcon,
  BadgePercentIcon,
  BadgeCheckIcon,
  CheckIcon,
  ChevronDownIcon,
  CircleDollarSignIcon,
  LayoutGridIcon,
  PackageCheckIcon,
  RotateCcwIcon,
  RotateCwIcon,
  ShoppingBagIcon,
  SlidersHorizontalIcon,
  StarIcon,
  TagIcon,
  TicketPercentIcon,
} from "lucide-react"

import { getCatalogCategories, getHome } from "@/api/catalog/queries"
import type {
  CatalogSort,
  HomeCatalogFilters,
  HomeCatalogRequest,
  HomeResponse,
} from "@/api/catalog/types"
import { AppSelect } from "@/components/app-select"
import { EmptyState } from "@/components/layout/empty-state"
import NotFound from "@/components/layout/page-not-found"
import { MARKETPLACE_PRODUCT_GRID_CLASS_NAME } from "@/components/layout/site-container"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
  FieldTitle,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import { Separator } from "@/components/ui/separator"
import { Spinner } from "@/components/ui/spinner"
import { Typography } from "@/components/ui/typography"
import { QueryPlaceholder, useApiQuery } from "@/hooks/use-api-query"
import { formatCurrency } from "@/lib/format"
import { cn } from "@/lib/utils"
import { HomeBannerCarousel } from "@/modules/public/components/home-banner-carousel"
import { ProductCard } from "@/modules/public/components/product-card"
import { PublicShopCard } from "@/modules/public/components/public-shop-card"
import { isUnfilteredCatalogRequest } from "@/modules/public/lib/public-catalog-query"
import { catalogUrl } from "@/modules/public/lib/catalog-url"
import type { HomeProduct } from "@/types/catalog"

function CatalogCategoryIcon({ category }: { category: string }) {
  const Icon = category ? TagIcon : LayoutGridIcon

  return <Icon aria-hidden="true" className="size-4 shrink-0" />
}

type CatalogFilterInput = {
  sort: CatalogSort
  minPrice?: number
  maxPrice?: number
  inStock: boolean
  onSale: boolean
  liked: boolean
}

const catalogSortOptions: Array<{ value: CatalogSort; label: string }> = [
  { value: "recommended", label: "Phù hợp nhất" },
  { value: "popular", label: "Phổ biến" },
  { value: "newest", label: "Mới nhất" },
  { value: "best_selling", label: "Bán chạy" },
  { value: "price_asc", label: "Giá thấp đến cao" },
  { value: "price_desc", label: "Giá cao đến thấp" },
]

const pricePresets = [
  { label: "Dưới 100.000đ", minPrice: undefined, maxPrice: 100_000 },
  { label: "100.000đ – 300.000đ", minPrice: 100_000, maxPrice: 300_000 },
  { label: "300.000đ – 500.000đ", minPrice: 300_000, maxPrice: 500_000 },
  { label: "Trên 500.000đ", minPrice: 500_000, maxPrice: undefined },
] satisfies Array<{
  label: string
  minPrice: number | undefined
  maxPrice: number | undefined
}>

const shoppingSteps = [
  {
    icon: ShoppingBagIcon,
    title: "Chọn sản phẩm",
    description: "Xem thông tin rồi chọn sản phẩm phù hợp.",
  },
  {
    icon: TicketPercentIcon,
    title: "Chọn ưu đãi từ shop",
    description: "Áp dụng mã giảm giá phù hợp với sản phẩm.",
  },
  {
    icon: BadgeCheckIcon,
    title: "Kiểm tra và đặt hàng",
    description: "Xác nhận giá và thông tin giao hàng.",
  },
]

function filterInput(filters: HomeCatalogFilters): CatalogFilterInput {
  return {
    sort: filters.sort,
    minPrice: filters.min_price ?? undefined,
    maxPrice: filters.max_price ?? undefined,
    inStock: filters.in_stock,
    onSale: filters.on_sale,
    liked: filters.liked,
  }
}

function activeProductFilterCount(filters: CatalogFilterInput) {
  return [
    filters.sort !== "recommended",
    filters.minPrice !== undefined || filters.maxPrice !== undefined,
    filters.inStock,
    filters.onSale,
    filters.liked,
  ].filter(Boolean).length
}

function productHref(product: HomeProduct) {
  return `/shops/${encodeURIComponent(product.shop.code)}/products/${encodeURIComponent(product.slug)}`
}

function CatalogCategories({
  categories,
  category,
  search,
  filters,
}: {
  categories: string[]
  category: string
  search: string
  filters: CatalogFilterInput
}) {
  const options = ["", ...categories]

  return (
    <section
      id="danh-muc"
      aria-labelledby="danh-muc-title"
      tabIndex={-1}
      className="min-w-0 scroll-mt-4 space-y-3 md:scroll-mt-32"
    >
      <Typography id="danh-muc-title" as="h2" variant="section">
        Mua sắm theo danh mục
      </Typography>
      <nav aria-label="Danh mục sản phẩm" className="min-w-0">
        <ul className="flex flex-wrap gap-2 p-1">
          {options.map((item) => (
            <li key={item} className="max-w-full shrink-0">
              <Button
                nativeButton={false}
                render={
                  <Link
                    href={catalogUrl({ category: item, search, filters })}
                    prefetch={false}
                    aria-current={item === category ? "page" : undefined}
                  />
                }
                variant={item === category ? "default" : "outline"}
                className="max-w-full"
                startIcon={<CatalogCategoryIcon category={item} />}
              >
                <span className="truncate">{item || "Tất cả sản phẩm"}</span>
              </Button>
            </li>
          ))}
        </ul>
      </nav>
    </section>
  )
}

function priceValue(value: string): number | undefined {
  const normalized = value.trim()
  if (!normalized) return
  if (!/^\d+$/.test(normalized)) return Number.NaN
  const price = Number(normalized)
  return Number.isSafeInteger(price) && price <= 1_000_000_000
    ? price
    : Number.NaN
}

function CatalogControls({
  category,
  search,
  filters,
}: {
  category: string
  search: string
  filters: HomeCatalogFilters
}) {
  const router = useRouter()
  const current = filterInput(filters)
  const currentCount = activeProductFilterCount({
    ...current,
    sort: "recommended",
  })
  const [draft, setDraft] = useState(current)
  const [minPrice, setMinPrice] = useState(
    current.minPrice === undefined ? "" : String(current.minPrice)
  )
  const [maxPrice, setMaxPrice] = useState(
    current.maxPrice === undefined ? "" : String(current.maxPrice)
  )
  const [priceError, setPriceError] = useState("")
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [isPending, startTransition] = useTransition()
  const displayed = filtersOpen ? draft : current

  const navigate = (next: CatalogFilterInput) => {
    startTransition(() => {
      router.push(catalogUrl({ search, category, filters: next }))
    })
  }

  const apply = () => {
    const nextMin = priceValue(minPrice)
    const nextMax = priceValue(maxPrice)
    if (Number.isNaN(nextMin) || Number.isNaN(nextMax)) {
      setPriceError("Giá phải là số nguyên từ 0 đến 1 tỷ đồng.")
      return
    }
    if (nextMin !== undefined && nextMax !== undefined && nextMin > nextMax) {
      setPriceError("Giá tối thiểu không được lớn hơn giá tối đa.")
      return
    }
    setPriceError("")
    navigate({ ...draft, minPrice: nextMin, maxPrice: nextMax })
  }

  const reset = () => {
    const next: CatalogFilterInput = {
      sort: "recommended",
      inStock: false,
      onSale: false,
      liked: false,
    }
    setDraft(next)
    setMinPrice("")
    setMaxPrice("")
    setPriceError("")
    navigate(next)
  }

  return (
    <Card size="sm">
      <CardContent className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div
          className="flex min-w-0 flex-wrap items-center gap-1"
          aria-label="Lọc nhanh"
        >
          {(
            [
              { key: "onSale", label: "Đang giảm giá", icon: BadgePercentIcon },
              { key: "inStock", label: "Còn hàng", icon: PackageCheckIcon },
              { key: "liked", label: "Đánh giá tốt", icon: StarIcon },
            ] as const
          ).map(({ key, label, icon: Icon }) => (
            <Button
              key={key}
              size="sm"
              variant="filter"
              aria-pressed={displayed[key]}
              disabled={isPending}
              onClick={() => {
                const next = { ...displayed, [key]: !displayed[key] }
                if (filtersOpen) setDraft(next)
                else navigate(next)
              }}
            >
              <Icon aria-hidden="true" />
              {label}
            </Button>
          ))}
          {current.minPrice !== undefined || current.maxPrice !== undefined ? (
            <Badge variant="secondary" className="max-w-full">
              <span className="truncate">
                {current.maxPrice === undefined
                  ? `Từ ${formatCurrency(current.minPrice ?? 0)}`
                  : current.minPrice === undefined
                    ? `Đến ${formatCurrency(current.maxPrice)}`
                    : `${formatCurrency(current.minPrice)} – ${formatCurrency(current.maxPrice)}`}
              </span>
            </Badge>
          ) : null}
        </div>
        <div className="flex min-w-0 flex-wrap items-center gap-2 lg:shrink-0">
          <AppSelect
            id="catalog-sort"
            aria-label="Sắp xếp sản phẩm"
            placeholder="Chọn cách sắp xếp"
            options={catalogSortOptions}
            startIcon={<ArrowUpDownIcon />}
            value={displayed.sort}
            onValueChange={(sort) => {
              const next = { ...displayed, sort: sort as CatalogSort }
              if (filtersOpen) setDraft(next)
              else navigate(next)
            }}
            disabled={isPending}
            className="min-w-0 flex-1 basis-44 lg:w-52"
          />
          <Button
            type="button"
            variant={filtersOpen || currentCount > 0 ? "secondary" : "outline"}
            aria-controls="catalog-product-filters"
            aria-expanded={filtersOpen}
            onClick={() => setFiltersOpen((value) => !value)}
          >
            <SlidersHorizontalIcon aria-hidden="true" />
            Bộ lọc
            {currentCount > 0 ? (
              <Badge variant="outline">{currentCount}</Badge>
            ) : null}
            <ChevronDownIcon
              aria-hidden="true"
              className={cn(
                "transition-transform",
                filtersOpen && "rotate-180"
              )}
            />
          </Button>
        </div>
      </CardContent>
      {filtersOpen ? <Separator /> : null}
      <form
        id="catalog-product-filters"
        aria-label="Bộ lọc sản phẩm"
        className={cn("flex flex-col gap-4", !filtersOpen && "hidden")}
        onSubmit={(event) => {
          event.preventDefault()
          apply()
        }}
      >
        <CardContent>
          <Typography variant="body" tone="muted">
            Chọn điều kiện rồi bấm Áp dụng để cập nhật sản phẩm.
          </Typography>
          <FieldGroup className="grid gap-6 md:grid-cols-2">
            <Field className="gap-2" data-invalid={Boolean(priceError)}>
              <FieldTitle>
                <CircleDollarSignIcon
                  aria-hidden="true"
                  className="size-4 text-primary"
                />
                Khoảng giá
              </FieldTitle>
              <div className="grid grid-cols-2 gap-2">
                <Input
                  aria-label="Giá tối thiểu"
                  aria-invalid={Boolean(priceError)}
                  aria-describedby={
                    priceError ? "catalog-price-error" : undefined
                  }
                  inputMode="numeric"
                  min={0}
                  placeholder="Giá tối thiểu (₫)"
                  type="number"
                  value={minPrice}
                  onChange={(event) => setMinPrice(event.target.value)}
                />
                <Input
                  aria-label="Giá tối đa"
                  aria-invalid={Boolean(priceError)}
                  aria-describedby={
                    priceError ? "catalog-price-error" : undefined
                  }
                  inputMode="numeric"
                  min={0}
                  placeholder="Giá tối đa (₫)"
                  type="number"
                  value={maxPrice}
                  onChange={(event) => setMaxPrice(event.target.value)}
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {pricePresets.map((preset) => {
                  const selected =
                    minPrice ===
                      (preset.minPrice === undefined
                        ? ""
                        : String(preset.minPrice)) &&
                    maxPrice ===
                      (preset.maxPrice === undefined
                        ? ""
                        : String(preset.maxPrice))
                  return (
                    <Button
                      key={preset.label}
                      size="sm"
                      type="button"
                      variant={selected ? "secondary" : "outline"}
                      onClick={() => {
                        setMinPrice(
                          preset.minPrice === undefined
                            ? ""
                            : String(preset.minPrice)
                        )
                        setMaxPrice(
                          preset.maxPrice === undefined
                            ? ""
                            : String(preset.maxPrice)
                        )
                        setPriceError("")
                      }}
                    >
                      {preset.label}
                    </Button>
                  )
                })}
              </div>
              <FieldError id="catalog-price-error">{priceError}</FieldError>
            </Field>

            <FieldSet className="gap-3">
              <FieldLegend variant="label">Tình trạng sản phẩm</FieldLegend>
              {[
                {
                  id: "catalog-in-stock",
                  label: "Còn hàng",
                  icon: PackageCheckIcon,
                  checked: draft.inStock,
                  update: (checked: boolean) =>
                    setDraft((value) => ({ ...value, inStock: checked })),
                },
                {
                  id: "catalog-on-sale",
                  label: "Đang giảm giá",
                  icon: BadgePercentIcon,
                  checked: draft.onSale,
                  update: (checked: boolean) =>
                    setDraft((value) => ({ ...value, onSale: checked })),
                },
                {
                  id: "catalog-liked",
                  label: "Được đánh giá tốt",
                  icon: StarIcon,
                  checked: draft.liked,
                  update: (checked: boolean) =>
                    setDraft((value) => ({ ...value, liked: checked })),
                },
              ].map((option) => (
                <Field key={option.id} orientation="horizontal">
                  <Checkbox
                    id={option.id}
                    checked={option.checked}
                    onCheckedChange={(checked) =>
                      option.update(Boolean(checked))
                    }
                  />
                  <FieldLabel htmlFor={option.id}>
                    <option.icon
                      aria-hidden="true"
                      className="size-4 shrink-0 text-muted-foreground"
                    />
                    {option.label}
                  </FieldLabel>
                </Field>
              ))}
            </FieldSet>
          </FieldGroup>
        </CardContent>
        <CardFooter className="justify-end gap-2">
          <Button
            disabled={isPending}
            size="sm"
            type="button"
            variant="ghost"
            onClick={reset}
            startIcon={<RotateCcwIcon />}
          >
            Xóa lọc
          </Button>
          <Button disabled={isPending} size="sm" type="submit">
            {isPending ? (
              <Spinner aria-label="Đang áp dụng" />
            ) : (
              <CheckIcon aria-hidden="true" />
            )}
            Áp dụng
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}

function ShoppingGuide() {
  return (
    <section
      id="cach-thuc-hoat-dong"
      aria-label="Cách mua hàng"
      className="scroll-mt-36 md:scroll-mt-28"
    >
      <Accordion>
        <AccordionItem value="shopping-guide">
          <AccordionTrigger>
            Mua sắm trên Deal Hay như thế nào?
          </AccordionTrigger>
          <AccordionContent>
            <ItemGroup className="grid gap-4 md:grid-cols-3">
              {shoppingSteps.map(({ icon: Icon, title, description }) => (
                <Item
                  key={title}
                  size="sm"
                  variant="muted"
                  className="flex-nowrap items-start"
                >
                  <ItemMedia variant="icon">
                    <Icon aria-hidden="true" />
                  </ItemMedia>
                  <ItemContent className="min-w-0">
                    <ItemTitle>{title}</ItemTitle>
                    <ItemDescription>{description}</ItemDescription>
                  </ItemContent>
                </Item>
              ))}
            </ItemGroup>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </section>
  )
}

function CatalogProductShelf({
  title,
  href,
  linkLabel,
  products,
}: {
  title: string
  href?: string
  linkLabel?: string
  products: HomeProduct[]
}) {
  if (products.length === 0) return null

  return (
    <section aria-label={title} className="min-w-0 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Typography as="h2" variant="section">
          {title}
        </Typography>
        {href && linkLabel ? (
          <Button
            nativeButton={false}
            render={<Link href={href} />}
            variant="ghost"
            size="sm"
          >
            {linkLabel}
            <ArrowRightIcon aria-hidden="true" />
          </Button>
        ) : null}
      </div>
      <div className={MARKETPLACE_PRODUCT_GRID_CLASS_NAME}>
        {products.map((product) => (
          <ProductCard
            key={product.id}
            cartShopCode={product.shop.code}
            eyebrow={product.shop.name}
            href={productHref(product)}
            product={product}
          />
        ))}
      </div>
    </section>
  )
}

function selectShelf(
  products: HomeProduct[] | undefined,
  usedIds: Set<string>
) {
  if (!products) return []

  const selected = products.filter(({ id }) => !usedIds.has(id)).slice(0, 5)
  selected.forEach(({ id }) => usedIds.add(id))
  return selected
}

function TrendingProductShelf({
  products,
  shownIds,
}: {
  products: Promise<HomeProduct[]>
  shownIds: string[]
}) {
  return (
    <CatalogProductShelf
      title="Sản phẩm được yêu thích"
      href={catalogUrl({ filters: { sort: "popular", liked: true } })}
      linkLabel="Xem thêm"
      products={selectShelf(use(products), new Set(shownIds))}
    />
  )
}

function InfiniteProductCatalog({
  initialProducts,
  request,
  title,
  headingAs,
  filtered,
  controls,
}: {
  initialProducts: HomeResponse["products"]
  request: Omit<HomeCatalogRequest, "page">
  title: string
  headingAs: "h1" | "h2"
  filtered: boolean
  controls: ReactNode
}) {
  const [items, setItems] = useState(initialProducts.data)
  const [currentPage, setCurrentPage] = useState(initialProducts.current_page)
  const [lastPage, setLastPage] = useState(initialProducts.last_page)
  const [total, setTotal] = useState(initialProducts.total)
  const [loadingMore, setLoadingMore] = useState(false)
  const [loadError, setLoadError] = useState<Error>()
  const sentinelRef = useRef<HTMLDivElement>(null)
  const loadingRef = useRef(false)
  const mountedRef = useRef(true)
  const hasMore = currentPage < lastPage

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  const loadMore = useCallback(async () => {
    if (loadingRef.current || currentPage >= lastPage) return
    loadingRef.current = true
    setLoadingMore(true)
    setLoadError(undefined)
    try {
      const response = await getHome({
        ...request,
        page: String(currentPage + 1),
      })
      if (!mountedRef.current) return
      setItems((current) => {
        const knownIds = new Set(current.map((product) => product.id))
        return [
          ...current,
          ...response.products.data.filter(
            (product) => !knownIds.has(product.id)
          ),
        ]
      })
      setCurrentPage(response.products.current_page)
      setLastPage(response.products.last_page)
      setTotal(response.products.total)
    } catch (error) {
      if (mountedRef.current)
        setLoadError(
          error instanceof Error
            ? error
            : new Error("Không thể tải thêm sản phẩm.")
        )
    } finally {
      loadingRef.current = false
      if (mountedRef.current) setLoadingMore(false)
    }
  }, [currentPage, lastPage, request])

  useEffect(() => {
    const sentinel = sentinelRef.current
    if (
      !sentinel ||
      !hasMore ||
      loadError ||
      !("IntersectionObserver" in window)
    )
      return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) void loadMore()
      },
      { rootMargin: "600px 0px" }
    )
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [hasMore, loadError, loadMore])

  return (
    <section className="min-w-0 space-y-4" aria-labelledby="products-heading">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <Typography
            as={headingAs}
            variant={headingAs === "h1" ? "page" : "section"}
            id="products-heading"
            className="wrap-anywhere"
          >
            {title}
          </Typography>
          <Typography variant="body" tone="muted" aria-live="polite">
            {items.length < total
              ? `Đang hiển thị ${items.length} trong ${total} sản phẩm`
              : `${total} sản phẩm`}
          </Typography>
        </div>
        {filtered ? (
          <Button
            nativeButton={false}
            render={<Link href="/" />}
            variant="ghost"
            size="sm"
            startIcon={<RotateCcwIcon />}
          >
            Xóa tất cả bộ lọc
          </Button>
        ) : null}
      </div>

      {controls}

      {items.length > 0 ? (
        <>
          <div className={MARKETPLACE_PRODUCT_GRID_CLASS_NAME}>
            {items.map((product, index) => (
              <ProductCard
                key={product.id}
                cartShopCode={product.shop.code}
                headingAs={headingAs === "h1" ? "h2" : "h3"}
                eyebrow={product.shop.name}
                href={productHref(product)}
                priorityImage={filtered && index === 0}
                product={product}
              />
            ))}
          </div>
          <div
            ref={sentinelRef}
            className="flex min-h-16 items-center justify-center"
          >
            {loadingMore ? (
              <span className="inline-flex items-center gap-2" role="status">
                <Spinner aria-hidden="true" />
                Đang tải thêm sản phẩm…
              </span>
            ) : loadError ? (
              <Alert
                variant="destructive"
                className="w-auto justify-items-center text-center"
              >
                <AlertDescription>
                  Không thể tải thêm sản phẩm.
                </AlertDescription>
                <Button
                  size="sm"
                  variant="outline"
                  startIcon={<RotateCwIcon />}
                  onClick={() => void loadMore()}
                >
                  Thử lại
                </Button>
              </Alert>
            ) : hasMore ? (
              <Button variant="outline" onClick={() => void loadMore()}>
                Xem thêm sản phẩm
              </Button>
            ) : (
              <Typography variant="metadata" tone="muted">
                Đã hiển thị toàn bộ {total} sản phẩm.
              </Typography>
            )}
          </div>
        </>
      ) : (
        <EmptyState
          title={filtered ? "Chưa tìm thấy sản phẩm" : "Chưa có sản phẩm"}
          description={
            filtered
              ? "Thử thay đổi khoảng giá, điều kiện lọc hoặc danh mục."
              : "Các sản phẩm đang bán sẽ xuất hiện tại đây."
          }
          action={
            <Button
              nativeButton={false}
              render={<Link href={filtered ? "/" : "/shops"} />}
              variant="outline"
            >
              {filtered ? "Về trang khám phá" : "Khám phá gian hàng"}
              <ArrowRightIcon aria-hidden="true" />
            </Button>
          }
        />
      )}
    </section>
  )
}

export function HomePageContainer({
  categorySlug,
  search,
  filters,
  initialData,
  initialError,
  trending,
}: {
  categorySlug?: string
  search?: string
  filters: CatalogFilterInput
  initialData?: HomeResponse
  initialError?: string
  trending?: Promise<HomeProduct[]>
}) {
  const canPersonalize = isUnfilteredCatalogRequest({
    categorySlug,
    q: search,
    ...filters,
  })
  const initialRequest: HomeCatalogRequest = {
    categorySlug,
    page: "1",
    q: search,
    ...filters,
  }
  const query = useApiQuery(
    JSON.stringify(["home", initialRequest]),
    () => getHome(initialRequest),
    {
      initialData,
      initialError,
      revalidateOnMount: canPersonalize ? "authenticated" : false,
      sessionSensitive: canPersonalize,
    }
  )
  const { data: publicCategories } = useApiQuery(
    "public-catalog-categories",
    getCatalogCategories,
    { sessionSensitive: false }
  )

  const data = query.data
  if (!data)
    return (
      <div className="min-w-0 space-y-8 lg:space-y-12">
        {canPersonalize ? <HomeBannerCarousel /> : null}
        {canPersonalize || publicCategories?.length ? (
          <CatalogCategories
            categories={publicCategories ?? []}
            category=""
            search={search ?? ""}
            filters={filters}
          />
        ) : null}
        <div id="san-pham" className="scroll-mt-36 md:scroll-mt-28">
          <QueryPlaceholder error={query.error} />
        </div>
        {canPersonalize ? <ShoppingGuide /> : null}
      </div>
    )
  if (categorySlug && data.filters.category === "") return <NotFound />

  const activeCategory = data.filters.category
  const activeSearch = data.filters.q ?? search ?? ""
  const activeFilters = filterInput(data.filters)
  const products = data.products
  const request: Omit<HomeCatalogRequest, "page"> = {
    categorySlug,
    q: activeSearch || undefined,
    ...activeFilters,
  }
  const catalogKey = JSON.stringify(request)
  const productFeedKey = JSON.stringify([catalogKey, products.data])
  const productTitle = activeSearch
    ? `Kết quả cho “${activeSearch}”`
    : activeCategory || "Tất cả sản phẩm"
  const controls = (
    <CatalogControls
      key={catalogKey}
      category={activeCategory}
      search={activeSearch}
      filters={data.filters}
    />
  )
  const categories = (
    <CatalogCategories
      categories={publicCategories ?? data.categories}
      category={activeCategory}
      search={activeSearch}
      filters={activeFilters}
    />
  )
  const shownIds = new Set<string>()
  // The unfiltered public catalog uses recency ordering. Keep it independent of
  // the signed-in catalog, which may promote items from the viewer's interests.
  const recentProducts =
    initialData?.products.data ??
    (data.personalized ? undefined : products.data)
  const featured = canPersonalize
    ? selectShelf(recentProducts ?? products.data, shownIds)
    : []
  const fresh = canPersonalize ? selectShelf(recentProducts, shownIds) : []
  const recommended =
    canPersonalize && data.personalized ? products.data.slice(0, 5) : []

  return (
    <div
      className="min-w-0 space-y-8 lg:space-y-12"
      data-catalog-content="ready"
    >
      {canPersonalize ? <HomeBannerCarousel /> : null}

      {canPersonalize ? (
        <>
          {categories}
          <div
            id="san-pham"
            className="min-w-0 scroll-mt-36 space-y-4 md:scroll-mt-28"
          >
            <CatalogProductShelf
              title="Sản phẩm nổi bật"
              href="#danh-sach-san-pham"
              linkLabel="Xem tất cả"
              products={featured}
            />
            {controls}
          </div>

          {trending ? (
            <Suspense fallback={null}>
              <TrendingProductShelf
                products={trending}
                shownIds={[...shownIds]}
              />
            </Suspense>
          ) : null}

          {data.featuredShops.length > 0 ? (
            <section
              className="min-w-0 space-y-4"
              aria-labelledby="featured-shops-heading"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Typography
                  as="h2"
                  variant="section"
                  id="featured-shops-heading"
                >
                  Gian hàng nổi bật
                </Typography>
                <Button
                  nativeButton={false}
                  render={<Link href="/shops?view=discover" />}
                  variant="ghost"
                  size="sm"
                >
                  Khám phá gian hàng
                  <ArrowRightIcon aria-hidden="true" />
                </Button>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {data.featuredShops.map((shop) => (
                  <PublicShopCard key={shop.code} shop={shop} compact />
                ))}
              </div>
            </section>
          ) : null}

          <CatalogProductShelf
            title="Hàng mới về"
            href={catalogUrl({ filters: { sort: "newest" } })}
            linkLabel="Xem hàng mới"
            products={fresh}
          />

          <CatalogProductShelf title="Dành cho bạn" products={recommended} />
          <ShoppingGuide />
        </>
      ) : null}

      <div
        id={canPersonalize ? "danh-sach-san-pham" : "san-pham"}
        className="min-w-0 scroll-mt-36 md:scroll-mt-28"
      >
        <InfiniteProductCatalog
          key={productFeedKey}
          initialProducts={products}
          request={request}
          title={productTitle}
          headingAs={canPersonalize ? "h2" : "h1"}
          filtered={!canPersonalize}
          controls={
            canPersonalize ? null : (
              <div className="space-y-4">
                {categories}
                {controls}
              </div>
            )
          }
        />
      </div>
    </div>
  )
}
