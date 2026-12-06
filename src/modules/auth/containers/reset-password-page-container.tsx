import { AuthShell } from "@/modules/auth/containers/auth-shell"
import { ResetPasswordForm } from "@/modules/auth/components/reset-password-form"

export function ResetPasswordPageContainer({
  email,
  token,
}: {
  email?: string
  token?: string
}) {
  return (
    <AuthShell
      title="Đặt lại mật khẩu"
      description="Tạo mật khẩu mới để khôi phục quyền truy cập vào tài khoản DealHay."
    >
      <ResetPasswordForm email={email} token={token} />
    </AuthShell>
  )
}
