import Link from "next/link"
import { HouseIcon, SearchXIcon } from "lucide-react"

import { EmptyState } from "@/components/layout/empty-state"
import { buttonVariants } from "@/components/ui/button"

export default function NotFound() {
  return (
    <div className="grid min-h-96 items-center">
      <EmptyState
        title="Không tìm thấy nội dung"
        description="Trang bạn đang tìm có thể đã được di chuyển, ẩn hoặc không còn tồn tại."
        icon={<SearchXIcon aria-hidden="true" />}
        action={
          <Link href="/" className={buttonVariants()}>
            <HouseIcon aria-hidden="true" />
            Quay lại trang chủ
          </Link>
        }
      />
    </div>
  )
}
