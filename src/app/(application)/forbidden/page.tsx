import type { Metadata } from "next"
import Link from "next/link"
import { HouseIcon, ShieldXIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Typography } from "@/components/ui/typography"

export const metadata: Metadata = { title: "Không có quyền truy cập" }

export default function ForbiddenPage() {
  return (
    <Empty className="mx-auto max-w-lg">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <ShieldXIcon aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle>
          <Typography as="h1" variant="page">
            Không có quyền truy cập
          </Typography>
        </EmptyTitle>
        <EmptyDescription>
          Tài khoản hiện tại không được phép truy cập khu vực này.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Link href="/" className={buttonVariants()}>
          <HouseIcon aria-hidden="true" />
          Về trang chủ
        </Link>
      </EmptyContent>
    </Empty>
  )
}
