import { AuthShell } from "@/modules/auth/containers/auth-shell"
import { ForgotPasswordForm } from "@/modules/auth/components/forgot-password-form"

export function ForgotPasswordPageContainer() {
  return (
    <AuthShell
      title="Quên mật khẩu?"
      description="Nhập email đăng ký để nhận liên kết đặt lại mật khẩu."
    >
      <ForgotPasswordForm />
    </AuthShell>
  )
}
