import Link from "next/link"
import {
  ArrowUpRightIcon,
  HeartIcon,
  MapPinIcon,
  PackageIcon,
  ThumbsUpIcon,
  UsersIcon,
} from "lucide-react"

import { Item } from "@/components/ui/item"
import { Typography } from "@/components/ui/typography"
import { UserAvatar } from "@/components/user-avatar"
import type { FeaturedShop } from "@/types/catalog"

function ShopMetric({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof HeartIcon
  label: string
  value: number | string
}) {
  return (
    <Typography
      as="span"
      variant="metadata"
      tone="muted"
      className="flex min-w-0 items-center gap-1.5"
    >
      <Icon aria-hidden="true" className="size-3.5 shrink-0" />
      <span>
        {value} {label}
      </span>
    </Typography>
  )
}

export function PublicShopCard({
  shop,
  compact = false,
}: {
  shop: FeaturedShop
  compact?: boolean
}) {
  return (
    <Item
      render={<Link href={`/shops/${encodeURIComponent(shop.code)}`} />}
      aria-label={shop.name}
      size={compact ? "sm" : "default"}
      variant="outline"
      className="h-full flex-col items-stretch"
    >
      <div className="flex min-w-0 items-center gap-3">
        <UserAvatar name={shop.name} size="lg" src={shop.avatar_url} />
        <div className="min-w-0 flex-1">
          <Typography
            as="h3"
            variant="store"
            clamp={2}
            className="wrap-anywhere"
          >
            {shop.name}
          </Typography>
          <ShopMetric
            icon={PackageIcon}
            label="sản phẩm"
            value={shop.products_count.toLocaleString("vi-VN")}
          />
        </div>
        <ArrowUpRightIcon aria-hidden="true" className="size-4 shrink-0" />
      </div>

      {!compact && shop.description?.trim() ? (
        <Typography
          variant="body"
          tone="muted"
          clamp={2}
          className="wrap-anywhere"
        >
          {shop.description}
        </Typography>
      ) : null}
      {shop.address ? (
        <Typography
          variant="metadata"
          tone="muted"
          className="flex items-start gap-2"
        >
          <MapPinIcon aria-hidden="true" className="size-3.5 shrink-0" />
          <span className="min-w-0 wrap-anywhere">{shop.address}</span>
        </Typography>
      ) : null}
      {!compact ? (
        <div className="mt-auto flex flex-wrap gap-x-4 gap-y-2">
          <ShopMetric
            icon={UsersIcon}
            label="theo dõi"
            value={shop.followers_count.toLocaleString("vi-VN")}
          />
          <ShopMetric
            icon={HeartIcon}
            label="lượt thích"
            value={shop.likes_count.toLocaleString("vi-VN")}
          />
          {shop.satisfaction_rate == null ? null : (
            <ShopMetric
              icon={ThumbsUpIcon}
              label="hài lòng"
              value={`${shop.satisfaction_rate}%`}
            />
          )}
        </div>
      ) : null}
    </Item>
  )
}
