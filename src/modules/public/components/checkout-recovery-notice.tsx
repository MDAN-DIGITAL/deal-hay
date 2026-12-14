"use client"

import { useTransition } from "react"
import { RefreshCwIcon } from "lucide-react"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import type { useCheckoutAttempt } from "@/modules/public/lib/use-checkout-attempt"

export function CheckoutRecoveryNotice({
  attempt,
  retry,
  submitting,
}: {
  attempt: ReturnType<typeof useCheckoutAttempt>
  retry?: () => void
  submitting?: boolean
}) {
  const [checking, startTransition] = useTransition()
  const { status, inspect } = attempt
  if (status.kind === "ready" || status.kind === "complete") return null

  if (status.kind === "checking") {
    return (
      <Alert variant="info" role="status">
        <AlertDescription>Đang kiểm tra đơn hàng trước đó…</AlertDescription>
      </Alert>
    )
  }

  return (
    <Alert variant="warning" className="gap-3">
      <AlertDescription>
        {status.kind === "changed"
          ? "Lần đặt hàng đã thay đổi ở tab khác. Vui lòng tải lại trang để tiếp tục."
          : status.kind === "unavailable"
            ? "Chưa thể kiểm tra hoặc lưu trạng thái đặt hàng. Hãy kiểm tra kết nối và quyền lưu dữ liệu của trình duyệt."
            : "Hệ thống chưa xác nhận được kết quả. Bạn có thể kiểm tra lại hoặc gửi lại với cùng mã đặt hàng."}
      </AlertDescription>
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={checking || submitting}
          onClick={() => {
            if (status.kind === "changed") window.location.reload()
            else startTransition(inspect)
          }}
        >
          <RefreshCwIcon aria-hidden="true" />
          {status.kind === "changed" ? "Tải lại trang" : "Kiểm tra lại"}
        </Button>
        {status.kind === "unconfirmed" && status.hasDraft && retry ? (
          <Button
            type="button"
            size="sm"
            disabled={submitting || checking}
            onClick={retry}
          >
            Gửi lại yêu cầu trước
          </Button>
        ) : null}
      </div>
    </Alert>
  )
}
