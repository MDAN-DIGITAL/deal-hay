"use client"

import { StoreIcon } from "lucide-react"
import { useApiQuery, QueryPlaceholder } from "@/hooks/use-api-query"
import Link from "next/link"
import { redirect } from "next/navigation"

import { getShopManage } from "@/api/profile/queries"
import { PageHeader } from "@/components/layout/page-header"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Surface } from "@/components/ui/surface"
import { Typography } from "@/components/ui/typography"
import { ShopOwnerUpgradeForm } from "@/modules/profile/components/shop-owner-upgrade-form"
import { CreateProductForm } from "@/modules/shop-management/components/create-product-form"
import type { User } from "@/types/auth"

export function SellPageContainer({ user }: { user: User }) {
  const { data, error } = useApiQuery(
    JSON.stringify(["sell", user.id, user.role]),
    async () =>
      user.role === "shop_owner" ? getShopManage("categories") : null
  )
  if (user.role === "administrator") {
    redirect("/admin/shops")
  }

  if (user.role === "shop_owner") {
    if (!data) return <QueryPlaceholder error={error} />

    return (
      <div className="mx-auto w-full max-w-6xl space-y-8">
        <PageHeader
          title="Đăng sản phẩm"
          description="Thêm ảnh, giá và thông tin sản phẩm cho gian hàng của bạn."
          actions={
            <Button
              nativeButton={false}
              render={<Link href="/shop-manage" />}
              startIcon={<StoreIcon />}
              variant="outline"
            >
              Quản lý cửa hàng
            </Button>
          }
        />
        <Card className="overflow-clip">
          <CardHeader>
            <CardTitle as="h2">Thông tin sản phẩm</CardTitle>
          </CardHeader>
          <CardContent>
            <CreateProductForm
              categories={data.categories ?? []}
              descriptionToolbarClassName="top-16"
            />
          </CardContent>
        </Card>
      </div>
    )
  }

  if (user.role !== "customer") {
    redirect("/forbidden")
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8">
      <PageHeader
        title="Đăng ký bán hàng"
        description="Hoàn tất thông tin cửa hàng để đăng ký trở thành người bán."
      />
      <div className="grid items-start gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle as="h2">Thông tin đăng ký người bán</CardTitle>
            <CardDescription>
              Nhập thông tin gian hàng và người liên hệ.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ShopOwnerUpgradeForm user={user} />
          </CardContent>
        </Card>
        <Surface
          variant="muted"
          render={<aside aria-labelledby="seller-review-heading" />}
        >
          <div className="space-y-2">
            <Typography as="h2" id="seller-review-heading" variant="store">
              Xét duyệt đăng ký
            </Typography>
            <Typography variant="body" tone="muted">
              Quản trị viên sẽ xem xét yêu cầu. Sau khi được duyệt, bạn có thể
              đăng sản phẩm và quản lý gian hàng.
            </Typography>
          </div>
        </Surface>
      </div>
    </div>
  )
}
