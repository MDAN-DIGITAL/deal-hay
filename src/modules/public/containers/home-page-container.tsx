"use client"

import {
  type ReactNode,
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
  CircleCheckIcon,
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

import {
  getCatalogCategories,
  getHome,
  getShopDiscovery,
} from "@/api/catalog/queries"
import type {
  CatalogSort,
  HomeCatalogFilters,
  HomeCatalogRequest,
  HomeResponse,
  ShopDiscoveryResponse,
} from "@/api/catalog/types"
import { AppSelect } from "@/components/app-select"
import { EmptyState } from "@/components/layout/empty-state"
import NotFound from "@/components/layout/page-not-found"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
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
import { Spinner } from "@/components/ui/spinner"
import { QueryPlaceholder, useApiQuery } from "@/hooks/use-api-query"
import { formatCurrency } from "@/lib/format"
import { cn } from "@/lib/utils"
import { HomeBannerCarousel } from "@/modules/public/components/home-banner-carousel"
import { ProductCard } from "@/modules/public/components/product-card"
import { ShopDiscoveryFeed } from "@/modules/public/components/shop-discovery-feed"
import { isShopDiscoveryRequest } from "@/modules/public/lib/public-catalog-query"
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
  if (categories.length === 0) return null
  const options = ["", ...categories]

  return (
    <Card size="sm" className="gap-3">
      <CardHeader>
        <CardTitle as="h2" className="flex items-center gap-2">
          <LayoutGridIcon aria-hidden="true" className="size-4 text-primary" />
          Mua sắm theo danh mục
        </CardTitle>
      </CardHeader>
      <CardContent>
        <nav aria-label="Danh mục sản phẩm" className="min-w-0">
          <ul className="-m-1 flex gap-2 overflow-x-auto p-1">
            {options.map((item) => (
              <li key={item} className="shrink-0">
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
                  className="rounded-full"
                >
                  <CatalogCategoryIcon category={item} />
                  {item || "Tất cả sản phẩm"}
                </Button>
              </li>
            ))}
          </ul>
        </nav>
      </CardContent>
    </Card>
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
    <Card size="sm" className="gap-0 py-3">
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
            <Badge
              variant="secondary"
              className="h-auto py-1.5 whitespace-normal"
            >
              {current.maxPrice === undefined
                ? `Từ ${formatCurrency(current.minPrice ?? 0)}`
                : current.minPrice === undefined
                  ? `Đến ${formatCurrency(current.maxPrice)}`
                  : `${formatCurrency(current.minPrice)} – ${formatCurrency(current.maxPrice)}`}
            </Badge>
          ) : null}
        </div>
        <div className="flex min-w-0 items-center gap-2 max-[359px]:flex-wrap lg:shrink-0">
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
            className="flex-1 max-[359px]:basis-full lg:w-52"
          />
          <Button
            type="button"
            className="max-[359px]:w-full"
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
      <form
        id="catalog-product-filters"
        aria-label="Bộ lọc sản phẩm"
        className={cn(
          "mt-3 flex flex-col gap-4 border-t pt-4",
          !filtersOpen && "hidden"
        )}
        onSubmit={(event) => {
          event.preventDefault()
          apply()
        }}
      >
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Chọn điều kiện rồi bấm Áp dụng để cập nhật sản phẩm.
          </p>
          <FieldGroup className="grid gap-5 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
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
                  className="h-11"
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
                  className="h-11"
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
                      className="h-auto min-h-9 px-3 py-1.5 text-xs whitespace-normal"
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

            <FieldSet className="gap-3 border-t pt-4 md:border-t-0 md:border-l md:pt-0 md:pl-5">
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
                  <FieldLabel
                    htmlFor={option.id}
                    className="cursor-pointer font-normal"
                  >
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
        <CardFooter className="justify-end gap-2 border-t">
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

function ShoppingGuide({ compact = false }: { compact?: boolean } = {}) {
  const steps = (
    <ItemGroup className="grid gap-3 md:grid-cols-3">
      {shoppingSteps.map(({ icon: Icon, title, description }, index) => (
        <Item
          key={title}
          size="sm"
          variant="muted"
          className="flex-nowrap items-start"
        >
          <ItemMedia variant="icon" className="text-primary">
            <Icon aria-hidden="true" />
          </ItemMedia>
          <ItemContent className="min-w-0">
            <ItemTitle className="line-clamp-none">
              {index + 1}. {title}
            </ItemTitle>
            <ItemDescription>{description}</ItemDescription>
          </ItemContent>
        </Item>
      ))}
    </ItemGroup>
  )
  if (compact)
    return (
      <section
        id="cach-thuc-hoat-dong"
        aria-label="Cách mua hàng"
        className="scroll-mt-36 sm:scroll-mt-24"
      >
        <Card size="sm" className="py-0">
          <Accordion>
            <AccordionItem value="shopping-guide">
              <AccordionTrigger className="px-4">
                Mua sắm trên Deal Hay như thế nào?
              </AccordionTrigger>
              <AccordionContent className="px-4">{steps}</AccordionContent>
            </AccordionItem>
          </Accordion>
        </Card>
      </section>
    )
  return (
    <section
      id="cach-thuc-hoat-dong"
      aria-labelledby="shopping-guide-heading"
      className="scroll-mt-36 sm:scroll-mt-24"
    >
      <Card>
        <CardHeader>
          <CardTitle as="h2" id="shopping-guide-heading" className="text-lg">
            Mua sắm dễ dàng trên Deal Hay
          </CardTitle>
          <CardDescription>
            Chọn món bạn thích, kiểm tra ưu đãi và đặt hàng.
          </CardDescription>
        </CardHeader>
        <CardContent>{steps}</CardContent>
      </Card>
    </section>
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
  const singleProduct = total === 1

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
    if (!sentinel || !hasMore || loadError) return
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
          <CardTitle
            as={headingAs}
            id="products-heading"
            className="font-heading text-xl font-semibold tracking-tight wrap-anywhere sm:text-2xl"
          >
            {title}
          </CardTitle>
          <p aria-live="polite" className="text-sm text-muted-foreground">
            {items.length < total
              ? `Đang hiển thị ${items.length} trong ${total} sản phẩm`
              : `${total} sản phẩm`}
          </p>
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
          <div
            className={cn(
              "grid gap-3 sm:gap-4",
              !singleProduct &&
                "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5"
            )}
          >
            {items.map((product, index) => (
              <ProductCard
                key={product.id}
                cartShopCode={product.shop.code}
                layout={singleProduct ? "single" : "grid"}
                headingAs={headingAs === "h1" ? "h2" : "h3"}
                eyebrow={product.shop.name}
                href={productHref(product)}
                priorityImage={index === 0}
                product={product}
              />
            ))}
          </div>
          <div
            ref={sentinelRef}
            className="flex min-h-20 items-center justify-center py-3 text-sm text-muted-foreground"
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
              <span className="sr-only">Cuộn để tải thêm sản phẩm</span>
            ) : (
              <p className="inline-flex items-center gap-2">
                <CircleCheckIcon
                  aria-hidden="true"
                  className="size-4 text-success"
                />
                Đã hiển thị toàn bộ {total} sản phẩm.
              </p>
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

function ProductCatalogPageContainer({
  categorySlug,
  search,
  filters,
  initialData,
  initialError,
}: {
  categorySlug?: string
  search?: string
  filters: CatalogFilterInput
  initialData?: HomeResponse
  initialError?: string
}) {
  const canPersonalize =
    !categorySlug && !search && activeProductFilterCount(filters) === 0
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

  const data = query.data ?? initialData
  if (!data)
    return (
      <div className="min-w-0 space-y-6 sm:space-y-8">
        {canPersonalize ? <HomeBannerCarousel /> : null}
        <div id="san-pham" className="scroll-mt-36 sm:scroll-mt-24">
          <QueryPlaceholder error={query.error} />
        </div>
        {canPersonalize ? <ShoppingGuide /> : null}
      </div>
    )
  if (categorySlug && data.filters.category === "") return <NotFound />

  const activeCategory = data.filters.category
  const activeSearch = data.filters.q ?? search ?? ""
  const activeFilters = filterInput(data.filters)
  const filtered = Boolean(
    activeCategory ||
    activeSearch ||
    activeProductFilterCount(activeFilters) > 0
  )
  const products = data.products
  const isFirstBrowsePage = !filtered
  const request: Omit<HomeCatalogRequest, "page"> = {
    categorySlug,
    q: activeSearch || undefined,
    sort: activeFilters.sort,
    minPrice: activeFilters.minPrice,
    maxPrice: activeFilters.maxPrice,
    inStock: activeFilters.inStock,
    onSale: activeFilters.onSale,
    liked: activeFilters.liked,
  }
  const catalogKey = JSON.stringify(request)
  const productFeedKey = JSON.stringify([
    catalogKey,
    products.data.map((product) => product.id),
  ])
  const productTitle = activeSearch
    ? `Kết quả cho “${activeSearch}”`
    : activeCategory ||
      (data.personalized ? "Sản phẩm dành cho bạn" : "Khám phá sản phẩm")

  return (
    <div
      className="min-w-0 space-y-6 sm:space-y-8"
      data-catalog-content="ready"
    >
      {isFirstBrowsePage ? <HomeBannerCarousel /> : null}

      <CatalogCategories
        categories={
          publicCategories ?? initialData?.categories ?? data.categories
        }
        category={activeCategory}
        search={activeSearch}
        filters={activeFilters}
      />

      <div id="san-pham" className="min-w-0 scroll-mt-36 sm:scroll-mt-24">
        <InfiniteProductCatalog
          key={productFeedKey}
          initialProducts={products}
          request={request}
          title={productTitle}
          headingAs={isFirstBrowsePage ? "h2" : "h1"}
          filtered={filtered}
          controls={
            <CatalogControls
              key={catalogKey}
              category={activeCategory}
              search={activeSearch}
              filters={data.filters}
            />
          }
        />
      </div>

      {isFirstBrowsePage ? <ShoppingGuide /> : null}
    </div>
  )
}

type HomePageContainerProps = {
  categorySlug?: string
  search?: string
  filters: CatalogFilterInput
  initialData?: HomeResponse
  initialError?: string
  initialDiscovery?: ShopDiscoveryResponse
  initialDiscoveryError?: string
}

export function HomePageContainer(props: HomePageContainerProps) {
  if (
    isShopDiscoveryRequest({
      categorySlug: props.categorySlug,
      q: props.search,
      ...props.filters,
    })
  ) {
    return (
      <ShopDiscoveryHomePage
        initialData={props.initialDiscovery}
        initialError={props.initialDiscoveryError}
      />
    )
  }
  return <ProductCatalogPageContainer {...props} />
}

function ShopDiscoveryHomePage({
  initialData,
  initialError,
}: {
  initialData?: ShopDiscoveryResponse
  initialError?: string
}) {
  const query = useApiQuery(
    "home-shop-discovery-v2",
    () => getShopDiscovery(),
    {
      initialData,
      initialError,
      revalidateOnMount: "authenticated",
      sessionSensitive: true,
    }
  )
  const { data: publicCategories } = useApiQuery(
    "public-catalog-categories",
    getCatalogCategories,
    { sessionSensitive: false }
  )
  const data = query.data
  const filters: HomeCatalogFilters = {
    sort: "recommended",
    min_price: null,
    max_price: null,
    in_stock: false,
    on_sale: false,
    liked: false,
  }
  return (
    <div
      className="min-w-0 space-y-6 sm:space-y-8"
      data-catalog-content={data ? "ready" : undefined}
    >
      <HomeBannerCarousel />
      <CatalogCategories
        categories={publicCategories ?? data?.categories ?? []}
        category=""
        search=""
        filters={filterInput(filters)}
      />
      <ShoppingGuide compact />
      <div id="san-pham" className="min-w-0 scroll-mt-36 sm:scroll-mt-24">
        {data ? (
          <ShopDiscoveryFeed
            key={JSON.stringify([data.personalized, data.shops])}
            initialShops={data.shops}
            personalized={data.personalized}
            controls={
              <CatalogControls category="" search="" filters={filters} />
            }
          />
        ) : (
          <QueryPlaceholder error={query.error} />
        )}
      </div>
    </div>
  )
}
