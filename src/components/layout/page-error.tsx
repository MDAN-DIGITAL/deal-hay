"use client"

import { useEffect } from "react"
import { RotateCwIcon, TriangleAlertIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { EmptyState } from "@/components/layout/empty-state"

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => console.error(error), [error])

  return (
    <div className="grid min-h-96 items-center">
      <EmptyState
        title="Không thể tải nội dung"
        description="Đã có lỗi xảy ra khi kết nối tới hệ thống. Vui lòng thử lại sau ít phút."
        icon={<TriangleAlertIcon aria-hidden="true" />}
        action={
          <Button startIcon={<RotateCwIcon />} onClick={reset}>
            Thử tải lại
          </Button>
        }
      />
    </div>
  )
}
