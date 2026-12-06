"use client"

import { Surface } from "@/components/ui/surface"

import { useId, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import {
  TagIcon,
  HashIcon,
  BanknoteIcon,
  ListChecksIcon,
  ListXIcon,
  SaveIcon,
  XIcon,
  CopyIcon,
  PencilIcon,
  PlusIcon,
  SearchIcon,
  TicketPercentIcon,
  Trash2Icon,
} from "lucide-react"
import { toast } from "sonner"

import { AppSelect } from "@/components/app-select"
import { EmptyState } from "@/components/layout/empty-state"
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
import { DatePicker } from "@/components/ui/date-picker"
import { Input } from "@/components/ui/input"
import { Item } from "@/components/ui/item"
import { Label } from "@/components/ui/label"
import { Typography } from "@/components/ui/typography"
import {
  saveShopCouponAction,
  removeShopCouponAction,
} from "@/modules/shop-management/coupon-actions"
import { shopCouponSchema } from "@/modules/shop-management/schemas/shop-coupon"
import { formatCurrency, formatDate } from "@/lib/format"
import { parseLocalDateTime, toLocalDateTimeValue } from "@/lib/date-time"
import type { ShopCoupon, ShopCouponProduct } from "@/types/shop"

function couponStatus(coupon: ShopCoupon): string {
  if (!coupon.is_active) return "Đang tắt"
  if (coupon.ends_at && new Date(coupon.ends_at).getTime() <= Date.now())
    return "Đã hết hạn"
  if (coupon.usage_limit !== null && coupon.used_count >= coupon.usage_limit)
    return "Hết lượt"
  if (coupon.starts_at && new Date(coupon.starts_at).getTime() > Date.now())
    return "Sắp diễn ra"
  return "Đang áp dụng"
}

export function ShopCouponManager({
  coupons,
  products,
}: {
  coupons: ShopCoupon[]
  products: ShopCouponProduct[]
}) {
  const router = useRouter()
  const prefix = useId()
  const [editing, setEditing] = useState<ShopCoupon | null | undefined>(
    undefined
  )
  const [selected, setSelected] = useState<string[]>([])
  const [search, setSearch] = useState("")
  const [errors, setErrors] = useState<Record<string, string[] | undefined>>({})
  const [pending, startTransition] = useTransition()
  const [deleteId, setDeleteId] = useState<string | null>(null)

  function openForm(coupon: ShopCoupon | null) {
    setEditing(coupon)
    setSelected(coupon?.product_ids ?? [])
    setErrors({})
    setSearch("")
    setDeleteId(null)
  }

  function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    const data = new FormData(event.currentTarget)
    const nullableNumber = (key: string) =>
      data.get(key) ? Number(data.get(key)) : null
    const isoDate = (key: string) => {
      const localValue = String(data.get(key) ?? "")
      return localValue
        ? (parseLocalDateTime(localValue)?.toISOString() ?? localValue)
        : null
    }
    const values = {
      name: String(data.get("name") ?? ""),
      discount_type: data.get("discount_type"),
      discount_value: nullableNumber("discount_value"),
      minimum_order_amount: nullableNumber("minimum_order_amount"),
      maximum_discount_amount: nullableNumber("maximum_discount_amount"),
      usage_limit: nullableNumber("usage_limit"),
      starts_at: isoDate("starts_at"),
      ends_at: isoDate("ends_at"),
      is_active: data.get("is_active") === "on",
      product_ids: selected,
    }
    const parsed = shopCouponSchema.safeParse(values)
    if (!parsed.success) {
      setErrors(parsed.error.flatten().fieldErrors)
      return
    }
    setErrors({})
    startTransition(async () => {
      try {
        const result = await saveShopCouponAction(parsed.data, editing?.id)
        if (!result.success) {
          setErrors(result.errors ?? {})
          toast.error(result.message)
          return
        }
        toast.success(result.message)
        setEditing(undefined)
        router.refresh()
      } catch {
        toast.error("Kết nối bị gián đoạn. Vui lòng thử lưu lại.")
      }
    })
  }

  function remove(id: string) {
    startTransition(async () => {
      try {
        const result = await removeShopCouponAction(id)
        if (!result.success) return void toast.error(result.message)
        toast.success(result.message)
        setDeleteId(null)
        router.refresh()
      } catch {
        toast.error("Kết nối bị gián đoạn. Vui lòng thử xóa lại.")
      }
    })
  }

  const matching = products.filter((product) =>
    `${product.name} ${product.sku ?? ""}`
      .toLocaleLowerCase("vi")
      .includes(search.toLocaleLowerCase("vi"))
  )
  const error = (key: string) =>
    errors[key]?.[0] ? (
      <p
        id={`${prefix}-${key}-error`}
        className="text-sm text-destructive"
        role="alert"
      >
        {errors[key]?.[0]}
      </p>
    ) : null
  const field = (
    name: string,
    label: string,
    placeholder: string,
    defaultValue: string | number,
    type: "number" | "text" = "number",
    optional = false
  ) => (
    <div className="space-y-2">
      <Label htmlFor={`${prefix}-${name}`}>{label}</Label>
      <Input
        startIcon={
          type === "text" ? (
            <TagIcon />
          ) : name === "usage_limit" ? (
            <HashIcon />
          ) : name === "discount_value" ? (
            <TicketPercentIcon />
          ) : (
            <BanknoteIcon />
          )
        }
        id={`${prefix}-${name}`}
        name={name}
        placeholder={placeholder}
        type={type}
        defaultValue={defaultValue}
        required={!optional}
        min={
          type === "number"
            ? name === "minimum_order_amount"
              ? 0
              : 1
            : undefined
        }
        step={type === "number" ? 1 : undefined}
        aria-invalid={Boolean(errors[name])}
        aria-describedby={errors[name] ? `${prefix}-${name}-error` : undefined}
      />
      {error(name)}
    </div>
  )
  const dateField = (name: "starts_at" | "ends_at", label: string) => (
    <div className="space-y-2">
      <Label htmlFor={`${prefix}-${name}`}>{label}</Label>
      <DatePicker
        withTime
        id={`${prefix}-${name}`}
        name={name}
        placeholder={
          name === "starts_at"
            ? "Chọn ngày giờ bắt đầu"
            : "Chọn ngày giờ kết thúc"
        }
        defaultValue={toLocalDateTimeValue(editing?.[name] ?? null)}
        disabled={pending}
        aria-invalid={Boolean(errors[name])}
        aria-describedby={errors[name] ? `${prefix}-${name}-error` : undefined}
      />
      {error(name)}
    </div>
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Typography as="h2" variant="section">
          Ưu đãi từ shop
        </Typography>
        <Button
          type="button"
          onClick={() => openForm(null)}
          disabled={pending || products.length === 0}
          startIcon={<PlusIcon />}
        >
          Tạo ưu đãi
        </Button>
      </div>
      {products.length === 0 ? (
        <EmptyState
          icon={<TicketPercentIcon aria-hidden="true" />}
          title="Chưa có sản phẩm áp dụng"
          description="Thêm sản phẩm vào cửa hàng để tạo ưu đãi."
        />
      ) : null}

      {editing !== undefined ? (
        <Card>
          <CardHeader>
            <CardTitle as="h3">
              {editing ? "Chỉnh sửa ưu đãi" : "Tạo ưu đãi mới"}
            </CardTitle>
            <CardDescription>
              Mã coupon được hệ thống tự tạo và giữ cố định. Bạn chỉ cần đặt tên
              hiển thị dễ hiểu cho khách hàng.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              key={editing?.id ?? "new"}
              noValidate
              onSubmit={save}
              className="space-y-6"
            >
              <fieldset disabled={pending} className="space-y-6">
                {editing ? (
                  <Surface padding="sm" variant="muted">
                    <span className="text-muted-foreground">Mã hệ thống: </span>
                    <code className="break-all">{editing.code}</code>
                  </Surface>
                ) : null}
                {field(
                  "name",
                  "Tên hiển thị",
                  "Ví dụ: Ưu đãi cuối tuần",
                  editing?.name ?? "",
                  "text"
                )}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="space-y-2">
                    <Label htmlFor={`${prefix}-discount-type`}>
                      Hình thức giảm
                    </Label>
                    <AppSelect
                      startIcon={<TicketPercentIcon />}
                      id={`${prefix}-discount-type`}
                      name="discount_type"
                      placeholder="Chọn hình thức giảm"
                      defaultValue={editing?.discount_type ?? "fixed"}
                      disabled={pending}
                      required
                      aria-invalid={Boolean(errors.discount_type)}
                      aria-describedby={
                        errors.discount_type
                          ? `${prefix}-discount-type-error`
                          : undefined
                      }
                      options={[
                        { value: "fixed", label: "Giảm số tiền (đ)" },
                        { value: "percent", label: "Giảm phần trăm (%)" },
                      ]}
                    />
                    {errors.discount_type?.[0] ? (
                      <p
                        id={`${prefix}-discount-type-error`}
                        className="text-sm text-destructive"
                        role="alert"
                      >
                        {errors.discount_type[0]}
                      </p>
                    ) : null}
                  </div>
                  {field(
                    "discount_value",
                    "Giá trị giảm",
                    "Nhập số tiền hoặc phần trăm giảm",
                    editing?.discount_value ?? ""
                  )}
                  {field(
                    "minimum_order_amount",
                    "Tiền hàng tối thiểu (đ)",
                    "Nhập tiền hàng tối thiểu (đ)",
                    editing?.minimum_order_amount ?? 0
                  )}
                  {field(
                    "maximum_discount_amount",
                    "Giảm tối đa (đ, tùy chọn)",
                    "Nhập mức giảm tối đa (đ)",
                    editing?.maximum_discount_amount ?? "",
                    "number",
                    true
                  )}
                  {field(
                    "usage_limit",
                    "Tổng lượt sử dụng (tùy chọn)",
                    "Nhập số lượt sử dụng tối đa",
                    editing?.usage_limit ?? "",
                    "number",
                    true
                  )}
                  {dateField("starts_at", "Bắt đầu (tùy chọn)")}
                  {dateField("ends_at", "Kết thúc (tùy chọn)")}
                </div>
                <fieldset className="space-y-3">
                  <legend className="font-medium">
                    Sản phẩm áp dụng · Đã chọn {selected.length}
                  </legend>
                  <Input
                    startIcon={<SearchIcon />}
                    placeholder="Tìm tên hoặc SKU sản phẩm"
                    aria-label="Tìm sản phẩm áp dụng ưu đãi"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                  />
                  <div className="flex flex-wrap gap-2">
                    <Button
                      startIcon={<ListChecksIcon />}
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={pending}
                      onClick={() =>
                        setSelected((current) => [
                          ...new Set([
                            ...current,
                            ...matching.map((product) => product.id),
                          ]),
                        ])
                      }
                    >
                      Chọn tất cả kết quả
                    </Button>
                    <Button
                      startIcon={<ListXIcon />}
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={pending}
                      onClick={() => setSelected([])}
                    >
                      Bỏ chọn tất cả
                    </Button>
                  </div>
                  <Surface
                    padding="sm"
                    className="grid max-h-64 gap-1 overflow-y-auto"
                  >
                    {matching.map((product) => (
                      <Item
                        key={product.id}
                        render={
                          <Label htmlFor={`${prefix}-product-${product.id}`} />
                        }
                        selected={selected.includes(product.id)}
                        size="sm"
                        variant="interactive"
                      >
                        <Checkbox
                          id={`${prefix}-product-${product.id}`}
                          checked={selected.includes(product.id)}
                          disabled={pending}
                          onCheckedChange={(checked) =>
                            setSelected((current) =>
                              checked
                                ? [...current, product.id]
                                : current.filter((id) => id !== product.id)
                            )
                          }
                        />
                        <span className="min-w-0 flex-1">
                          <Typography
                            as="span"
                            variant="product"
                            className="block wrap-anywhere"
                          >
                            {product.name}
                          </Typography>
                          <Typography
                            as="span"
                            variant="metadata"
                            tone="muted"
                            className="wrap-anywhere"
                          >
                            {product.sku || "Chưa có SKU"} ·{" "}
                            {formatCurrency(product.price)}
                            {!product.is_active ? " · Đang ẩn" : ""}
                          </Typography>
                        </span>
                      </Item>
                    ))}
                    {!matching.length ? (
                      <p className="p-4 text-sm text-muted-foreground">
                        Không có sản phẩm phù hợp.
                      </p>
                    ) : null}
                  </Surface>
                  {error("product_ids")}
                </fieldset>
                <Label
                  htmlFor={`${prefix}-is-active`}
                  className="flex items-center gap-2 text-sm"
                >
                  <Checkbox
                    id={`${prefix}-is-active`}
                    name="is_active"
                    value="on"
                    disabled={pending}
                    defaultChecked={editing?.is_active ?? true}
                  />
                  Bật ưu đãi để khách hàng có thể sử dụng
                </Label>
                <div className="flex gap-3">
                  <Button
                    startIcon={editing ? <SaveIcon /> : <PlusIcon />}
                    type="submit"
                  >
                    {pending
                      ? "Đang lưu..."
                      : editing
                        ? "Lưu thay đổi"
                        : "Tạo ưu đãi và mã tự động"}
                  </Button>
                  <Button
                    startIcon={<XIcon />}
                    type="button"
                    variant="outline"
                    onClick={() => setEditing(undefined)}
                  >
                    Hủy
                  </Button>
                </div>
              </fieldset>
            </form>
          </CardContent>
        </Card>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2">
        {coupons.map((coupon) => (
          <Card key={coupon.id} size="sm">
            <CardHeader>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <Typography as="h3" variant="store" className="wrap-anywhere">
                    {coupon.name}
                  </Typography>
                  <Typography variant="price">
                    Giảm{" "}
                    {coupon.discount_type === "percent"
                      ? `${coupon.discount_value}%`
                      : formatCurrency(coupon.discount_value)}
                  </Typography>
                </div>
                <Badge
                  variant={
                    couponStatus(coupon) === "Đang áp dụng"
                      ? "success"
                      : "secondary"
                  }
                >
                  {couponStatus(coupon)}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="flex-1 gap-4">
              <div className="space-y-1">
                <Typography variant="metadata" tone="muted">
                  Tiền hàng từ {formatCurrency(coupon.minimum_order_amount)}
                  {coupon.maximum_discount_amount !== null
                    ? ` · Giảm tối đa ${formatCurrency(coupon.maximum_discount_amount)}`
                    : ""}
                </Typography>
                <Typography variant="metadata" tone="muted">
                  Áp dụng cho {coupon.product_ids?.length ?? 0} sản phẩm · Đã
                  dùng {coupon.used_count}
                  {coupon.usage_limit !== null
                    ? `/${coupon.usage_limit}`
                    : " lượt"}
                </Typography>
                <Typography variant="metadata" tone="muted">
                  {coupon.starts_at
                    ? `Từ ${formatDate(coupon.starts_at)}`
                    : "Bắt đầu ngay"}
                  {coupon.ends_at
                    ? ` · Đến ${formatDate(coupon.ends_at)}`
                    : " · Không giới hạn thời gian"}
                </Typography>
              </div>
              <Surface
                padding="sm"
                variant="muted"
                className="flex items-center gap-2"
              >
                <code
                  className="min-w-0 flex-1 truncate text-xs"
                  title={coupon.code}
                >
                  {coupon.code}
                </code>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Sao chép mã ${coupon.name}`}
                  tooltip={`Sao chép mã ${coupon.name}`}
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(coupon.code)
                      toast.success("Đã sao chép mã ưu đãi.")
                    } catch {
                      toast.error(
                        "Không sao chép được mã. Vui lòng chọn và sao chép mã."
                      )
                    }
                  }}
                >
                  <CopyIcon className="size-4" />
                </Button>
              </Surface>
            </CardContent>
            <CardFooter divided>
              {deleteId === coupon.id ? (
                <Surface padding="sm" variant="danger" className="space-y-2">
                  <p className="text-sm">
                    Xóa ưu đãi “{coupon.name}”? Ưu đãi đã có đơn hàng chỉ có thể
                    tắt.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      startIcon={<Trash2Icon />}
                      type="button"
                      size="sm"
                      variant="destructive"
                      disabled={pending}
                      onClick={() => remove(coupon.id)}
                    >
                      {pending ? "Đang xóa..." : "Xác nhận xóa"}
                    </Button>
                    <Button
                      startIcon={<XIcon />}
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={pending}
                      onClick={() => setDeleteId(null)}
                    >
                      Hủy
                    </Button>
                  </div>
                </Surface>
              ) : (
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={pending}
                    onClick={() => openForm(coupon)}
                  >
                    <PencilIcon />
                    Chỉnh sửa
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    disabled={pending}
                    onClick={() => setDeleteId(coupon.id)}
                  >
                    <Trash2Icon />
                    Xóa
                  </Button>
                </div>
              )}
            </CardFooter>
          </Card>
        ))}
      </div>
      {!coupons.length && editing === undefined && products.length > 0 ? (
        <EmptyState
          icon={<TicketPercentIcon aria-hidden="true" />}
          title="Chưa có ưu đãi từ shop"
          description="Tạo ưu đãi đầu tiên để khách tìm và sử dụng khi đặt hàng."
        />
      ) : null}
    </div>
  )
}
