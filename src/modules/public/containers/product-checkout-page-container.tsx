"use client"

import { useApiQuery, QueryPlaceholder } from "@/hooks/use-api-query"
import Link from "next/link"
import { ArrowLeftIcon } from "lucide-react"

import { getCheckoutProduct } from "@/api/catalog/queries"
import { EmptyState } from "@/components/layout/empty-state"
import { useSession } from "@/components/session-provider"
import { buttonVariants } from "@/components/ui/button"
import { OrderConfirmation } from "@/modules/public/components/checkout-receipt"
import { CheckoutRecoveryNotice } from "@/modules/public/components/checkout-recovery-notice"
import { ProductCheckout } from "@/modules/public/components/product-checkout"
import { resolveCheckoutVariant } from "@/modules/public/lib/product-checkout"
import { productPricing } from "@/modules/public/lib/product-pricing"
import { useCheckoutAttempt } from "@/modules/public/lib/use-checkout-attempt"

type CheckoutPageProps = {
  shopUserCode: string
  productSlug: string
  variantId?: string | string[]
  cartQuantity?: number
  initialDiscountCode?: string
  initialShopCouponCode?: string
}

export function ProductCheckoutPageContainer(props: CheckoutPageProps) {
  const { user, loading } = useSession()
  if (loading) return <QueryPlaceholder />

  return (
    <CheckoutPage
      key={JSON.stringify([user?.id, props.shopUserCode, props.productSlug])}
      buyerId={user?.id}
      {...props}
    />
  )
}

function CheckoutPage({
  buyerId,
  shopUserCode,
  productSlug,
  variantId,
  cartQuantity,
  initialDiscountCode,
  initialShopCouponCode,
}: CheckoutPageProps & { buyerId?: string }) {
  const attempt = useCheckoutAttempt(buyerId, shopUserCode, productSlug)
  const { data, error } = useApiQuery(
    JSON.stringify(["checkout", shopUserCode, productSlug, variantId]),
    () => getCheckoutProduct(shopUserCode, productSlug)
  )
  const selection = data && resolveCheckoutVariant(data.product, variantId)
  if (attempt.status.kind === "complete") {
    return (
      <OrderConfirmation
        key={attempt.status.receipt.id}
        receipt={attempt.status.receipt}
        shopCode={shopUserCode}
        shop={data?.shop}
        fromCart={cartQuantity !== undefined}
        canStartNew={Boolean(data && selection && !selection.invalidVariant)}
        startNew={attempt.startNew}
      />
    )
  }

  if (!data || !selection || selection.invalidVariant) {
    return (
      <div className="space-y-6">
        <CheckoutRecoveryNotice attempt={attempt} />
        {selection?.invalidVariant ? (
          <EmptyState
            title="Phân loại đã chọn không còn khả dụng"
            description="Cửa hàng đã thay đổi phân loại sản phẩm. Vui lòng chọn lại trước khi đặt hàng."
            action={
              <Link
                href={`/shops/${encodeURIComponent(shopUserCode)}/products/${encodeURIComponent(productSlug)}`}
                className={buttonVariants()}
              >
                <ArrowLeftIcon /> Chọn lại phân loại
              </Link>
            }
          />
        ) : (
          <QueryPlaceholder error={error} />
        )}
      </div>
    )
  }

  const product = data.product
  const { variant } = selection
  const { salePrice } = productPricing(product, variant)
  const hasVariants = product.has_variants || product.variants.length > 0
  const stock = variant?.stock ?? (hasVariants ? 0 : product.stock)

  return (
    <ProductCheckout
      key={JSON.stringify([
        product.id,
        variantId ?? null,
        cartQuantity ?? null,
        initialDiscountCode ?? null,
        initialShopCouponCode ?? null,
        attempt.formVersion,
      ])}
      attempt={attempt}
      shop={data.shop}
      product={product}
      variant={variant}
      salePrice={salePrice}
      stock={stock}
      cartQuantity={cartQuantity}
      initialDiscountCode={initialDiscountCode}
      initialShopCouponCode={initialShopCouponCode}
    />
  )
}
