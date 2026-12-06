"use client"

import Link from "next/link"
import { useTransition } from "react"
import { HeartIcon, ThumbsDownIcon, ThumbsUpIcon } from "lucide-react"
import { toast } from "sonner"

import { ApiError } from "@/api/client"
import { useSession } from "@/components/session-provider"
import { Button } from "@/components/ui/button"
import { Typography } from "@/components/ui/typography"
import { getAuthPageHref } from "@/lib/auth-redirect"
import { reactShopAction, toggleFollowAction } from "@/modules/public/actions"
import type { PublicShop } from "@/types/catalog"

export function ShopEngagement({
  shop,
  returnTo = `/shops/${shop.code}`,
}: {
  shop: PublicShop
  returnTo?: string
}) {
  const [isPending, startTransition] = useTransition()
  const { user, loading } = useSession()
  const disabled = loading || isPending || !shop.viewer.can_interact
  const runAction = (action: () => Promise<void>, message: string) =>
    startTransition(async () => {
      try {
        await action()
        toast.success(message)
      } catch (error) {
        toast.error(
          error instanceof ApiError
            ? error.message
            : "Không thể cập nhật tương tác. Vui lòng thử lại."
        )
      }
    })

  return (
    <div className="min-w-0 space-y-3">
      <div className="flex min-w-0 flex-wrap gap-2">
        <Button
          aria-label={`${shop.viewer.is_following ? "Bỏ theo dõi" : "Theo dõi"} cửa hàng, ${shop.followers_count} người theo dõi`}
          aria-pressed={shop.viewer.is_following}
          size="wrap"
          disabled={disabled}
          type="button"
          variant={shop.viewer.is_following ? "secondary" : "outline"}
          onClick={() =>
            runAction(
              () => toggleFollowAction(shop.code, shop.viewer.is_following),
              shop.viewer.is_following
                ? "Đã bỏ theo dõi cửa hàng."
                : "Đã theo dõi cửa hàng."
            )
          }
        >
          <HeartIcon />
          {shop.viewer.is_following ? "Đã theo dõi" : "Theo dõi"}{" "}
          <span className="tabular-nums">{shop.followers_count}</span>
        </Button>
        {(["like", "dislike"] as const).map((reaction) => {
          const selected = shop.viewer.reaction === reaction
          const positive = reaction === "like"
          const Icon = positive ? ThumbsUpIcon : ThumbsDownIcon
          const count = positive ? shop.likes_count : shop.dislikes_count
          return (
            <Button
              key={reaction}
              aria-label={`${selected ? "Bỏ " : ""}${positive ? "thích" : "không thích"} cửa hàng, ${count} lượt`}
              aria-pressed={selected}
              size="wrap"
              disabled={disabled}
              type="button"
              variant={selected ? "secondary" : "outline"}
              onClick={() =>
                runAction(
                  () => reactShopAction(shop.code, selected ? null : reaction),
                  selected ? "Đã bỏ phản hồi của bạn." : "Đã ghi nhận phản hồi."
                )
              }
            >
              <Icon />
              {positive ? "Thích" : "Không thích"}{" "}
              <span className="tabular-nums">{count}</span>
            </Button>
          )
        })}
      </div>
      {!loading && !user ? (
        <Typography variant="metadata" tone="muted">
          <Link
            className="text-primary underline underline-offset-4"
            href={getAuthPageHref("/sign-in", returnTo)}
          >
            Đăng nhập
          </Link>{" "}
          để theo dõi và thích cửa hàng.
        </Typography>
      ) : null}
      {user?.user_code === shop.code ? (
        <Typography variant="metadata" tone="muted">
          Đây là cửa hàng của bạn.
        </Typography>
      ) : null}
    </div>
  )
}
