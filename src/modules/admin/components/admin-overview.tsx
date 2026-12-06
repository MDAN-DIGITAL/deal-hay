"use client"

import Link from "next/link"
import {
  ArrowRightIcon,
  FolderTreeIcon,
  LockIcon,
  StoreIcon,
  TicketCheckIcon,
  UsersIcon,
} from "lucide-react"
import { getAdminOverview } from "@/api/admin/queries"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { EmptyState } from "@/components/layout/empty-state"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import { StatCard } from "@/components/ui/section"
import { Typography } from "@/components/ui/typography"
import { QueryPlaceholder, useApiQuery } from "@/hooks/use-api-query"
import { formatDate } from "@/lib/format"

export function AdminOverview() {
  const { data, error } = useApiQuery("admin-overview", getAdminOverview)
  if (!data) return <QueryPlaceholder error={error} />
  const metrics = [
    {
      label: "Người dùng",
      value: data.users,
      icon: UsersIcon,
      description: "Tài khoản trong hệ thống",
    },
    {
      label: "Cửa hàng",
      value: data.shops,
      icon: StoreIcon,
      description: "Tổng số gian hàng",
    },
    {
      label: "Danh mục",
      value: data.categories,
      icon: FolderTreeIcon,
      description: `${data.active_categories} danh mục đang hiển thị`,
    },
    {
      label: "Yêu cầu chờ xử lý",
      value: data.pending_tickets,
      icon: TicketCheckIcon,
      description: "Cần quản trị viên xem xét",
    },
  ]
  const tasks = [
    {
      href: "/admin/tickets?status=pending",
      label: "Yêu cầu cần xử lý",
      description: "Duyệt nâng cấp, mở khóa và khiếu nại",
      count: data.pending_tickets,
      icon: TicketCheckIcon,
    },
    {
      href: "/admin/shops?status=locked",
      label: "Cửa hàng đang khóa",
      description: "Kiểm tra tình trạng và lý do khóa",
      count: data.locked_shops,
      icon: LockIcon,
    },
    {
      href: "/admin/categories",
      label: "Danh mục đang ẩn",
      description: "Rà soát danh mục sản phẩm dùng chung",
      count: data.categories - data.active_categories,
      icon: FolderTreeIcon,
    },
  ]
  return (
    <div className="space-y-8">
      <div className="grid items-start gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle as="h2" variant="section">
              Yêu cầu đang chờ xử lý
            </CardTitle>
            <CardAction>
              <Button
                variant="ghost"
                nativeButton={false}
                render={<Link href="/admin/tickets?status=pending" />}
              >
                Xem tất cả <ArrowRightIcon aria-hidden="true" />
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent>
            {data.recent_tickets.length ? (
              <ItemGroup>
                {data.recent_tickets.map((ticket) => (
                  <Item
                    key={ticket.id}
                    variant="interactive"
                    render={
                      <Link
                        href={`/admin/tickets?status=pending&ticket=${encodeURIComponent(ticket.id)}`}
                      />
                    }
                  >
                    <ItemContent>
                      <ItemTitle>{ticket.type_label}</ItemTitle>
                      <ItemDescription>
                        {ticket.user_name ?? "Ẩn danh"} ·{" "}
                        {formatDate(ticket.created_at)}
                      </ItemDescription>
                    </ItemContent>
                    <ItemActions>
                      <Badge variant="warning">Chờ xử lý</Badge>
                      <ArrowRightIcon className="size-4" aria-hidden="true" />
                    </ItemActions>
                  </Item>
                ))}
              </ItemGroup>
            ) : (
              <EmptyState
                title="Đã xử lý hết yêu cầu"
                description="Yêu cầu mới sẽ xuất hiện tại đây."
              />
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle as="h2" variant="section">
              Cần chú ý
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ItemGroup>
              {tasks.map((task) => (
                <Item
                  key={task.href}
                  variant="interactive"
                  render={<Link href={task.href} />}
                >
                  <ItemMedia variant="icon">
                    <task.icon aria-hidden="true" />
                  </ItemMedia>
                  <ItemContent>
                    <ItemTitle>{task.label}</ItemTitle>
                    <ItemDescription>{task.description}</ItemDescription>
                  </ItemContent>
                  <ItemActions>
                    <Badge variant={task.count ? "default" : "secondary"}>
                      {task.count}
                    </Badge>
                    <ArrowRightIcon className="size-4" aria-hidden="true" />
                  </ItemActions>
                </Item>
              ))}
            </ItemGroup>
          </CardContent>
        </Card>
      </div>
      <section aria-labelledby="admin-summary" className="space-y-4">
        <Typography as="h2" id="admin-summary" variant="section">
          Tình hình hệ thống
        </Typography>
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {metrics.map((metric) => (
            <StatCard
              key={metric.label}
              {...metric}
              icon={<metric.icon />}
              compact
            />
          ))}
        </div>
      </section>
      <section aria-labelledby="admin-quick-links" className="space-y-4">
        <Typography as="h2" id="admin-quick-links" variant="section">
          Quản lý nhanh
        </Typography>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href="/admin/users" />}
            startIcon={<UsersIcon />}
          >
            Người dùng
          </Button>
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href="/admin/shops" />}
            startIcon={<StoreIcon />}
          >
            Cửa hàng
          </Button>
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href="/admin/categories" />}
            startIcon={<FolderTreeIcon />}
          >
            Danh mục
          </Button>
        </div>
      </section>
    </div>
  )
}
