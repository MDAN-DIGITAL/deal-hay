import { GuestGuard } from "@/components/session-provider"
import { AuthShell } from "@/modules/auth/containers/auth-shell"
import { SignUpForm } from "@/modules/auth/components/sign-up-form"

export function SignUpPageContainer({ redirectTo }: { redirectTo?: string }) {
  return (
    <GuestGuard redirectTo={redirectTo}>
      <AuthShell
        title="Tạo tài khoản"
        description="Theo dõi gian hàng, nhận thông báo và trò chuyện trực tiếp với người bán."
        showMarketplace
      >
        <SignUpForm redirectTo={redirectTo} />
      </AuthShell>
    </GuestGuard>
  )
}
