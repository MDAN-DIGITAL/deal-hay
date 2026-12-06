"use client"

import { useState, useTransition } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ShoppingBagIcon,
  BanIcon,
  BookmarkIcon,
  CopyIcon,
  RefreshCwIcon,
  TicketPercentIcon,
} from "lucide-react"
import { toast } from "sonner"
import { MediaImage } from "@/components/media-image"
import { EmptyState } from "@/components/layout/empty-state"
import { PageHeader } from "@/components/layout/page-header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Spinner } from "@/components/ui/spinner"
import { Surface } from "@/components/ui/surface"
import { Typography } from "@/components/ui/typography"
import { formatDate } from "@/lib/format"
import {
  loadDiscountCodesAction,
  saveDiscountCodeAction,
} from "@/modules/discount-codes/actions"
import type { ProductDiscountCode } from "@/types/discount-code"
import { formatDiscountCodeValue } from "@/modules/discount-codes/lib/format-discount-code"
import {
  discountCodeCanBeSaved,
  discountCodeProductHref,
} from "@/modules/discount-codes/lib/discount-codes"

export function DiscountCodesPageClient({
  codes: initialCodes,
}: {
  codes: ProductDiscountCode[]
}) {
  const [codes, setCodes] = useState(initialCodes)
  const [pending, startTransition] = useTransition()
  const router = useRouter()
  const saveCode = (code: ProductDiscountCode, useNow = false) =>
    startTransition(async () => {
      const state = await saveDiscountCodeAction(code.id)
      if (!state.success || !state.data) {
        toast.error(state.message)
        return
      }
      const saved = state.data
      setCodes((items) =>
        items.map((item) => (item.id === saved.id ? saved : item))
      )
      toast.success(state.message)
      if (useNow && saved.is_available)
        router.push(discountCodeProductHref(saved))
      else if (useNow)
        toast.error(
          "Mã đã được lưu nhưng hiện chưa thể áp dụng cho sản phẩm này."
        )
    })
  const reload = () =>
    startTransition(async () => {
      const state = await loadDiscountCodesAction()
      if (!state.success || !state.data) {
        toast.error(state.message)
        return
      }
      setCodes(state.data)
    })

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8">
      <PageHeader
        title="Mã giảm giá của tôi"
        description="Mỗi mã dùng một lần trước ngày hết hạn. Bạn có thể cộng nhiều mã cho cùng sản phẩm, tối đa bằng tiền hàng."
        actions={
          <Button
            variant="outline"
            disabled={pending}
            onClick={reload}
            startIcon={
              pending ? <Spinner role={undefined} /> : <RefreshCwIcon />
            }
            aria-busy={pending}
          >
            Tải lại
          </Button>
        }
      />
      {codes.length === 0 ? (
        <EmptyState
          title="Bạn chưa có mã giảm giá"
          description="Các mã giảm giá của bạn sẽ xuất hiện tại đây để lưu và dùng cho lần mua tiếp theo."
          action={
            <Button
              nativeButton={false}
              render={<Link href="/" />}
              startIcon={<ShoppingBagIcon />}
            >
              Khám phá sản phẩm
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {codes.map((code) => {
            const canSave = discountCodeCanBeSaved(code)
            const status = code.used_at
              ? "Đã dùng"
              : code.is_available
                ? "Có thể sử dụng"
                : canSave
                  ? "Chưa lưu"
                  : "Không còn hiệu lực"

            return (
              <Card key={code.id} size="sm">
                <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Typography as="h2" variant="section" tone="primary">
                      Giảm {formatDiscountCodeValue(code)}
                    </Typography>
                    <Badge variant={code.is_available ? "success" : "outline"}>
                      {status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="flex-1 gap-4">
                  <div className="flex items-center gap-3">
                    <MediaImage
                      src={code.product.image_url}
                      alt=""
                      className="size-16 shrink-0"
                      sizes="64px"
                      variant="thumbnail"
                    />
                    <div className="min-w-0 space-y-1">
                      <Typography variant="product" clamp={2}>
                        {code.product.name}
                      </Typography>
                      <Typography variant="metadata" tone="muted" clamp={1}>
                        {code.product.shop.name}
                      </Typography>
                    </div>
                  </div>
                  <Surface
                    padding="sm"
                    variant="muted"
                    className="flex items-center justify-between gap-2"
                  >
                    <Typography
                      variant="product"
                      className="min-w-0 wrap-anywhere"
                    >
                      <code>{code.code}</code>
                    </Typography>
                    <Button
                      aria-label={`Sao chép mã ${code.code}`}
                      tooltip={`Sao chép mã ${code.code}`}
                      variant="ghost"
                      size="icon-sm"
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(code.code)
                          toast.success("Đã sao chép mã giảm giá.")
                        } catch {
                          toast.error(
                            "Không sao chép được. Bạn có thể chọn và sao chép mã trực tiếp."
                          )
                        }
                      }}
                    >
                      <CopyIcon />
                    </Button>
                  </Surface>
                  <Typography variant="metadata" tone="muted">
                    Hạn dùng{" "}
                    <time dateTime={code.expires_at}>
                      {formatDate(code.expires_at)}
                    </time>
                  </Typography>
                </CardContent>
                <CardFooter divided className="flex-wrap gap-2">
                  {code.is_available ? (
                    <Button
                      nativeButton={false}
                      render={<Link href={discountCodeProductHref(code)} />}
                      startIcon={<TicketPercentIcon />}
                    >
                      Dùng ngay
                    </Button>
                  ) : canSave ? (
                    <Button
                      startIcon={<TicketPercentIcon />}
                      disabled={pending}
                      onClick={() => saveCode(code, true)}
                    >
                      Dùng ngay
                    </Button>
                  ) : (
                    <Button startIcon={<BanIcon />} disabled>
                      Không thể sử dụng
                    </Button>
                  )}
                  {canSave ? (
                    <Button
                      startIcon={<BookmarkIcon />}
                      variant="outline"
                      disabled={pending}
                      onClick={() => saveCode(code)}
                    >
                      Lưu dùng sau
                    </Button>
                  ) : code.saved_at ? (
                    <Typography as="span" variant="metadata" tone="muted">
                      Đã lưu vào tài khoản
                    </Typography>
                  ) : null}
                </CardFooter>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
