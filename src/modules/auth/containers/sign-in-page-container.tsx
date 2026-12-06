import { GuestGuard } from "@/components/session-provider"
import { AuthShell } from "@/modules/auth/containers/auth-shell"
import { SignInForm } from "@/modules/auth/components/sign-in-form"

export function SignInPageContainer({ redirectTo }: { redirectTo?: string }) {
  return (
    <GuestGuard redirectTo={redirectTo}>
      <AuthShell
        title="Đăng nhập"
        description="Truy cập tài khoản để quản lý hồ sơ, gian hàng và tin nhắn của bạn."
        showMarketplace
      >
        <SignInForm redirectTo={redirectTo} />
      </AuthShell>
    </GuestGuard>
  )
}
