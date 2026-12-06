"use client"

import {
  ArrowRightIcon,
  MinusIcon,
  PlusIcon,
  ShoppingBagIcon,
  Trash2Icon,
  TriangleAlertIcon,
} from "lucide-react"
import Link from "next/link"
import { useEffect, useState, useTransition } from "react"
import { toast } from "sonner"

import { ApiError } from "@/api/client"
import { getCheckoutProduct } from "@/api/catalog/queries"
import type { CheckoutProductResponse } from "@/api/catalog/types"
import { EmptyState } from "@/components/layout/empty-state"
import { MediaImage } from "@/components/media-image"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ButtonGroup, ButtonGroupText } from "@/components/ui/button-group"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { PageHeading } from "@/components/ui/page-heading"
import { Section } from "@/components/ui/section"
import { Typography } from "@/components/ui/typography"
import { useApiQuery } from "@/hooks/use-api-query"
import { formatCurrency } from "@/lib/format"
import {
  productCheckoutHref,
  productDetailHref,
} from "@/modules/public/lib/product-checkout"
import { productPricing } from "@/modules/public/lib/product-pricing"
import {
  cartAvailability,
  cartLineKey,
  productVariantLabel,
  type CartLine,
} from "../lib/cart"
import { addCartItem, removeCartItem, useCart } from "../lib/cart-store"

type ProductRef = Pick<CartLine, "productId" | "productSlug" | "shopCode">
type Inventory = CheckoutProductResponse | "unavailable" | "error"

async function checkInventory({
  productId,
  productSlug,
  shopCode,
}: ProductRef): Promise<Inventory> {
  try {
    const snapshot = await getCheckoutProduct(shopCode, productSlug)
    return snapshot.product.id === productId ? snapshot : "unavailable"
  } catch (error) {
    return error instanceof ApiError &&
      (error.status === 404 || error.status === 410)
      ? "unavailable"
      : "error"
  }
}

async function loadCartInventory(products: ProductRef[]) {
  const result = new Map<string, Inventory>()
  for (let start = 0; start < products.length; start += 6) {
    await Promise.all(
      products.slice(start, start + 6).map(async (product) => {
        result.set(product.productId, await checkInventory(product))
      })
    )
  }
  return result
}

function CartRow({
  line,
  lines,
  inventory,
  onInventoryChange,
}: {
  line: CartLine
  lines: readonly CartLine[]
  inventory: Inventory | undefined
  onInventoryChange: (productId: string, inventory: Inventory) => void
}) {
  const [pending, startTransition] = useTransition()
  const snapshot = typeof inventory === "object" ? inventory : undefined
  const available =
    snapshot && cartAvailability(snapshot.product, line.variantId, lines)
  const canOrder = !!available && line.quantity <= available.maxQuantity
  const livePrice =
    snapshot && available
      ? productPricing(snapshot.product, available.variant).salePrice
      : undefined
  const variantLabel = available?.variant
    ? productVariantLabel(available.variant)
    : line.variantLabel
  const label = variantLabel
    ? `${line.productName}, ${variantLabel}`
    : line.productName
  const options = { variantId: line.variantId ?? undefined }
  const href = productDetailHref(line.shopCode, line.productSlug, options)

  const change = (operation: () => Promise<void>) =>
    startTransition(async () => {
      try {
        await operation()
      } catch (error) {
        toast.error(
          error instanceof TypeError
            ? "Chưa kiểm tra được tồn kho. Vui lòng thử lại."
            : error instanceof Error
              ? error.message
              : "Không thể cập nhật giỏ hàng."
        )
      }
    })

  return (
    <Card role="listitem" size="sm">
      <CardContent>
        <div className="flex items-start gap-4">
          <Link href={href} className="shrink-0" aria-label={label}>
            <MediaImage
              src={snapshot?.product.image_url}
              alt=""
              variant="thumbnail"
              fit="contain"
              className="size-16 sm:size-24"
              sizes="(min-width: 640px) 96px, 64px"
            />
          </Link>
          <div className="min-w-0 flex-1 space-y-2">
            <Typography as="h2" variant="product">
              <Link href={href} className="hover:text-primary">
                {snapshot?.product.name ?? line.productName}
              </Link>
            </Typography>
            <Typography
              variant="metadata"
              tone="muted"
              className="wrap-anywhere"
            >
              {snapshot?.shop.name ?? line.shopName}
              {variantLabel ? ` · ${variantLabel}` : ""}
            </Typography>
            {livePrice !== undefined ? (
              <div className="flex flex-wrap items-baseline gap-1">
                <Typography as="span" variant="price">
                  {formatCurrency(livePrice)}
                </Typography>
                <Typography as="span" variant="metadata" tone="muted">
                  / sản phẩm
                </Typography>
              </div>
            ) : null}
            <Badge
              variant={
                available && available.stock > 0 ? "secondary" : "outline"
              }
            >
              {available
                ? available.stock > 0
                  ? `Kho còn ${available.stock} sản phẩm`
                  : "Hết hàng"
                : inventory === "error"
                  ? "Chưa kiểm tra được tồn kho"
                  : inventory
                    ? "Không còn bán"
                    : "Đang kiểm tra tồn kho"}
            </Badge>
            {available && canOrder ? (
              <Typography variant="metadata" tone="muted" aria-live="polite">
                Có thể thêm {available.remaining} sản phẩm
              </Typography>
            ) : null}
          </div>
        </div>
        {available && available.stock > 0 && !canOrder ? (
          <Alert variant="warning" role="status">
            <TriangleAlertIcon aria-hidden="true" />
            <AlertDescription>
              {available.maxQuantity > 0
                ? `Có thể mua tối đa ${available.maxQuantity} sản phẩm với phân loại này. Vui lòng giảm số lượng.`
                : "Số lượng trong giỏ đã vượt tồn. Vui lòng giảm số lượng ở phân loại khác của sản phẩm này."}
            </AlertDescription>
          </Alert>
        ) : null}
      </CardContent>

      <CardFooter divided className="flex-wrap justify-between gap-3">
        <div className="flex items-center gap-2">
          <ButtonGroup aria-label={`Điều chỉnh số lượng ${label}`}>
            <Button
              type="button"
              size="icon"
              variant="outline"
              aria-label={`Giảm số lượng ${label}`}
              tooltip="Giảm số lượng"
              disabled={pending || line.quantity <= 1}
              onClick={() => change(() => removeCartItem(line, 1))}
            >
              <MinusIcon aria-hidden="true" />
            </Button>
            <ButtonGroupText
              render={<output />}
              aria-label={`Số lượng ${label}`}
            >
              {line.quantity}
            </ButtonGroupText>
            <Button
              type="button"
              size="icon"
              variant="outline"
              aria-label={`Tăng số lượng ${label}`}
              tooltip="Tăng số lượng"
              disabled={pending || !available?.remaining}
              onClick={() =>
                change(async () => {
                  const current = await checkInventory(line)
                  onInventoryChange(line.productId, current)
                  if (current === "unavailable")
                    throw new Error("Sản phẩm hiện không còn bán.")
                  if (current === "error")
                    throw new Error(
                      "Chưa kiểm tra được tồn kho. Vui lòng thử lại."
                    )
                  await addCartItem(current, line.variantId, line.productId)
                })
              }
            >
              <PlusIcon aria-hidden="true" />
            </Button>
          </ButtonGroup>
          <Button
            type="button"
            size="icon"
            variant="ghost"
            aria-label={`Xóa ${label} khỏi giỏ`}
            tooltip="Xóa khỏi giỏ"
            disabled={pending}
            onClick={() => change(() => removeCartItem(line))}
          >
            <Trash2Icon aria-hidden="true" />
          </Button>
        </div>
        {canOrder && !pending ? (
          <Button
            className="w-full sm:w-auto"
            nativeButton={false}
            startIcon={<ShoppingBagIcon />}
            render={
              <Link
                href={productCheckoutHref(line.shopCode, line.productSlug, {
                  ...options,
                  cartQuantity: line.quantity,
                })}
                prefetch={false}
              />
            }
          >
            Đặt sản phẩm này
          </Button>
        ) : (
          <Button
            type="button"
            className="w-full sm:w-auto"
            startIcon={<ShoppingBagIcon />}
            disabled
          >
            Đặt sản phẩm này
          </Button>
        )}
      </CardFooter>
    </Card>
  )
}

function CartItems({ lines }: { lines: readonly CartLine[] }) {
  const [revision, setRevision] = useState(0)
  const products = [
    ...new Map(
      lines.map(({ productId, productSlug, shopCode }) => [
        productId,
        { productId, productSlug, shopCode },
      ])
    ).values(),
  ]
  const { data } = useApiQuery(
    JSON.stringify(["cart-inventory", products, revision]),
    () => loadCartInventory(products),
    { sessionSensitive: false }
  )
  const [updates, setUpdates] = useState<{
    base: typeof data
    inventory: Map<string, Inventory>
  } | null>(null)
  const inventoryFor = (id: string) =>
    (updates?.base === data ? updates?.inventory.get(id) : undefined) ??
    data?.get(id)
  const updateInventory = (productId: string, inventory: Inventory) => {
    setUpdates((previous) => ({
      base: data,
      inventory: new Map(
        previous?.base === data ? previous?.inventory : undefined
      ).set(productId, inventory),
    }))
  }
  useEffect(() => {
    const refresh = () => setRevision((previous) => previous + 1)
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) refresh()
    }
    window.addEventListener("focus", refresh)
    window.addEventListener("pageshow", onPageShow)
    return () => {
      window.removeEventListener("focus", refresh)
      window.removeEventListener("pageshow", onPageShow)
    }
  }, [])

  const subtotal = lines.reduce((sum, line) => {
    const snapshot = inventoryFor(line.productId)
    if (!snapshot || typeof snapshot !== "object") return sum
    const available = cartAvailability(snapshot.product, line.variantId, lines)
    if (!available || line.quantity > available.maxQuantity) return sum
    return (
      sum +
      productPricing(snapshot.product, available.variant).salePrice *
        line.quantity
    )
  }, 0)

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
      <div
        role="list"
        aria-label="Sản phẩm trong giỏ"
        className="grid min-w-0 gap-4"
      >
        {lines.map((line) => (
          <CartRow
            key={cartLineKey(line)}
            line={line}
            lines={lines}
            inventory={inventoryFor(line.productId)}
            onInventoryChange={updateInventory}
          />
        ))}
      </div>
      <aside
        className="lg:sticky lg:top-40"
        aria-labelledby="cart-summary-title"
      >
        <Section title={<h2 id="cart-summary-title">Tóm tắt giỏ hàng</h2>}>
          <dl className="space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <Typography as="dt" variant="metadata" tone="muted">
                Số mặt hàng
              </Typography>
              <dd>{lines.length}</dd>
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <Typography as="dt" variant="metadata" tone="muted">
                Tạm tính hàng đủ kho
              </Typography>
              <Typography as="dd" variant="price" aria-live="polite">
                {data ? formatCurrency(subtotal) : "Đang kiểm tra…"}
              </Typography>
            </div>
          </dl>
          <Typography variant="metadata" tone="muted">
            Đặt từng sản phẩm để xác nhận phí giao hàng và áp dụng ưu đãi.
          </Typography>
        </Section>
      </aside>
    </div>
  )
}

export function CartPage() {
  const lines = useCart()
  return (
    <section
      className="mx-auto max-w-6xl space-y-6 sm:space-y-8"
      id="cart-heading"
      aria-label="Giỏ hàng"
    >
      <PageHeading
        title="Giỏ hàng"
        actions={
          lines.length ? (
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href="/" />}
            >
              Tiếp tục mua sắm <ArrowRightIcon aria-hidden="true" />
            </Button>
          ) : undefined
        }
      />
      {lines.length ? (
        <CartItems lines={lines} />
      ) : (
        <EmptyState
          title="Giỏ hàng đang trống"
          description="Chọn sản phẩm bạn muốn mua để thêm vào giỏ."
          action={
            <Button
              nativeButton={false}
              render={<Link href="/" />}
              startIcon={<ArrowRightIcon />}
            >
              Khám phá sản phẩm
            </Button>
          }
        />
      )}
    </section>
  )
}
