"use client"

import { useState, useTransition } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import Link from "next/link"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"
import {
  MailIcon,
  ShieldCheckIcon,
  PhoneIcon,
  MapPinIcon,
  ImageIcon,
  KeyRoundIcon,
  SlidersHorizontalIcon,
  StoreIcon,
  UserRoundIcon,
} from "lucide-react"

import { FormSubmitButton } from "@/components/form-submit-button"
import { AddressFields } from "@/components/address-fields"
import { PageHeader } from "@/components/layout/page-header"
import { PasswordInput } from "@/components/password-input"
import { SelectedFilePreview } from "@/components/selected-file-preview"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Surface } from "@/components/ui/surface"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Typography } from "@/components/ui/typography"
import { UserAvatar } from "@/components/user-avatar"
import {
  appendOptionalFile,
  applyServerErrors,
  runUploadAction,
} from "@/lib/form-utils"
import { IMAGE_UPLOAD_ACCEPT } from "@/lib/validation"
import { ImageUploadProgress } from "@/components/image-upload-progress"
import { useImageUpload } from "@/hooks/use-image-upload"
import type { User } from "@/types/auth"
import {
  updateAvatarAction,
  updatePasswordAction,
  updateProfileAction,
} from "@/modules/profile/actions"
import { ShopOwnerUpgradeForm } from "@/modules/profile/components/shop-owner-upgrade-form"
import {
  avatarSchema,
  updatePasswordSchema,
  updateProfileSchema,
  type UpdatePasswordValues,
  type UpdateProfileValues,
} from "@/modules/profile/schemas/profile"

function ProfileInfoForm({ user }: { user: User }) {
  const [isPending, startTransition] = useTransition()
  const [requiresEmailVerification, setRequiresEmailVerification] =
    useState(false)
  const form = useForm<UpdateProfileValues>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      full_name: user.full_name,
      email: user.email,
      email_change_code: "",
      phone_number: user.phone_number ?? "",
      province: user.province ?? "",
      ward: user.ward ?? "",
      address_detail: user.address_detail ?? "",
    },
  })

  const submitProfile = (values: UpdateProfileValues, resendCode = false) => {
    if (requiresEmailVerification && !resendCode && !values.email_change_code) {
      form.setError("email_change_code", {
        type: "required",
        message: "Vui lòng nhập mã xác thực gồm 6 chữ số.",
      })
      form.setFocus("email_change_code")
      return
    }
    startTransition(async () => {
      const state = await updateProfileAction(values)
      if (state.errors?.email_change_code?.length)
        setRequiresEmailVerification(true)
      const hasFieldErrors = applyServerErrors(state.errors, form.setError)

      if (state.success) {
        setRequiresEmailVerification(false)
        form.setValue("email_change_code", "")
        form.clearErrors("email_change_code")
        toast.success(state.message)
        return
      }

      if (!hasFieldErrors && state.message) {
        toast.error(state.message)
      }
    })
  }
  const onSubmit = form.handleSubmit((values) => submitProfile(values))
  const resendVerificationCode = () => {
    form.setValue("email_change_code", "")
    form.clearErrors("email_change_code")
    void form.handleSubmit((values) => submitProfile(values, true))()
  }

  return (
    <Form {...form}>
      <form className="space-y-4" noValidate onSubmit={onSubmit}>
        <div className="grid gap-4 md:grid-cols-2">
          <FormField
            control={form.control}
            name="full_name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Họ tên</FormLabel>
                <FormControl>
                  <Input
                    startIcon={<UserRoundIcon />}
                    placeholder="Nhập họ và tên"
                    type="text"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input
                    startIcon={<MailIcon />}
                    autoComplete="email"
                    inputMode="email"
                    placeholder="you@example.com"
                    type="text"
                    {...field}
                    disabled={isPending}
                    onChange={(event) => {
                      field.onChange(event)
                      setRequiresEmailVerification(false)
                      form.setValue("email_change_code", "")
                      form.clearErrors("email_change_code")
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          {requiresEmailVerification ? (
            <FormField
              control={form.control}
              name="email_change_code"
              render={({ field }) => (
                <FormItem className="md:col-span-2">
                  <FormLabel>Mã xác thực đổi email</FormLabel>
                  <FormControl>
                    <Input
                      startIcon={<ShieldCheckIcon />}
                      autoComplete="one-time-code"
                      inputMode="numeric"
                      maxLength={6}
                      placeholder="Nhập mã gồm 6 chữ số"
                      type="text"
                      {...field}
                      value={field.value ?? ""}
                      disabled={isPending}
                    />
                  </FormControl>
                  <FormDescription>
                    Nhập mã được gửi đến email hiện tại để xác nhận thay đổi.
                  </FormDescription>
                  <FormMessage />
                  <Button
                    startIcon={<MailIcon />}
                    disabled={isPending}
                    onClick={resendVerificationCode}
                    size="sm"
                    type="button"
                    variant="outline"
                  >
                    Gửi lại mã
                  </Button>
                </FormItem>
              )}
            />
          ) : null}
          <FormField
            control={form.control}
            name="phone_number"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Số điện thoại</FormLabel>
                <FormControl>
                  <Input
                    startIcon={<PhoneIcon />}
                    inputMode="tel"
                    placeholder="Nhập số điện thoại"
                    type="text"
                    {...field}
                    value={field.value ?? ""}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <AddressFields form={form} provinceName="province" wardName="ward" />
          <FormField
            control={form.control}
            name="address_detail"
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel>Địa chỉ chi tiết</FormLabel>
                <FormControl>
                  <Input
                    startIcon={<MapPinIcon />}
                    placeholder="Số nhà, tên đường hoặc thôn/xóm"
                    type="text"
                    {...field}
                    value={field.value ?? ""}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <FormSubmitButton
          idleText="Lưu thông tin"
          pending={isPending}
          pendingText="Đang lưu..."
        />
      </form>
    </Form>
  )
}

function PasswordForm() {
  const [isPending, startTransition] = useTransition()
  const form = useForm<UpdatePasswordValues>({
    resolver: zodResolver(updatePasswordSchema),
    defaultValues: {
      current_password: "",
      password: "",
      password_confirmation: "",
    },
  })

  const onSubmit = form.handleSubmit((values) => {
    startTransition(async () => {
      const state = await updatePasswordAction(values)
      const hasFieldErrors = applyServerErrors(state.errors, form.setError)

      if (state.success) {
        toast.success(state.message)
        form.reset()
        return
      }

      if (!hasFieldErrors && state.message) {
        toast.error(state.message)
      }
    })
  })

  return (
    <Form {...form}>
      <form className="space-y-4" noValidate onSubmit={onSubmit}>
        <FormField
          control={form.control}
          name="current_password"
          rules={{ deps: "password" }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Mật khẩu hiện tại</FormLabel>
              <FormControl>
                <PasswordInput
                  autoComplete="current-password"
                  maxLength={255}
                  placeholder="Nhập mật khẩu hiện tại"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="password"
          rules={{ deps: "password_confirmation" }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Mật khẩu mới</FormLabel>
              <FormControl>
                <PasswordInput
                  autoCapitalize="none"
                  autoComplete="new-password"
                  maxLength={72}
                  minLength={6}
                  placeholder="Nhập mật khẩu mới"
                  spellCheck={false}
                  {...field}
                />
              </FormControl>
              <FormDescription>
                Ít nhất 6 ký tự, có ít nhất một chữ cái và một chữ số.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="password_confirmation"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Xác nhận mật khẩu mới</FormLabel>
              <FormControl>
                <PasswordInput
                  autoCapitalize="none"
                  autoComplete="new-password"
                  maxLength={72}
                  minLength={6}
                  placeholder="Nhập lại mật khẩu mới"
                  spellCheck={false}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormSubmitButton
          startIcon={<KeyRoundIcon />}
          idleText="Cập nhật mật khẩu"
          pending={isPending}
          pendingText="Đang cập nhật..."
        />
      </form>
    </Form>
  )
}

function AvatarForm() {
  const [isPending, startTransition] = useTransition()
  const { prepareUploads, uploadProgress } = useImageUpload()
  const form = useForm<z.infer<typeof avatarSchema>>({
    resolver: zodResolver(avatarSchema),
    defaultValues: {
      avatar: undefined,
    },
  })

  const onSubmit = form.handleSubmit((values) => {
    const formData = new FormData()
    appendOptionalFile(formData, "avatar", values.avatar)

    startTransition(async () => {
      const state = await runUploadAction(async () =>
        updateAvatarAction(await prepareUploads(formData, "avatar"))
      )
      const hasFieldErrors = applyServerErrors(state.errors, form.setError)

      if (state.success) {
        toast.success(state.message)
        form.reset({ avatar: undefined })
        return
      }

      if (!hasFieldErrors && state.message) {
        toast.error(state.message)
      }
    })
  })

  return (
    <Form {...form}>
      <form className="space-y-4" noValidate onSubmit={onSubmit}>
        <FormField
          control={form.control}
          name="avatar"
          render={({ field: { onChange, value, ...field } }) => (
            <FormItem>
              <FormLabel>Ảnh đại diện</FormLabel>
              <FormControl>
                <div>
                  {value instanceof File ? (
                    <SelectedFilePreview
                      file={value}
                      onRemove={() => onChange(undefined)}
                    />
                  ) : (
                    <Input
                      startIcon={<ImageIcon />}
                      accept={IMAGE_UPLOAD_ACCEPT}
                      name={field.name}
                      ref={field.ref}
                      type="file"
                      onBlur={field.onBlur}
                      onChange={(event) =>
                        onChange(event.target.files?.[0] ?? undefined)
                      }
                    />
                  )}
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <ImageUploadProgress progress={isPending ? uploadProgress : null} />
        <FormSubmitButton
          startIcon={<ImageIcon />}
          idleText="Cập nhật avatar"
          pending={isPending}
          pendingText="Đang tải lên..."
        />
      </form>
    </Form>
  )
}

export function ProfilePageClient({ tab, user }: { tab?: string; user: User }) {
  const defaultTab =
    tab === "security"
      ? "security"
      : tab === "seller" && user.role === "customer"
        ? "seller"
        : "profile"

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8">
      <PageHeader
        title="Tài khoản của tôi"
        description="Cập nhật thông tin cá nhân, ảnh đại diện và mật khẩu."
        actions={
          <Button
            nativeButton={false}
            render={<Link href="/profile/interests?redirect=%2Fprofile" />}
            startIcon={<SlidersHorizontalIcon />}
            variant="outline"
          >
            Sở thích mua sắm
          </Button>
        }
      />
      <Surface render={<section aria-label="Thông tin tài khoản" />}>
        <div className="flex flex-wrap items-center gap-4">
          <UserAvatar name={user.full_name} size="lg" src={user.avatar_url} />
          <div className="min-w-0 flex-1">
            <Typography as="h2" variant="store" className="wrap-anywhere">
              {user.full_name}
            </Typography>
            <Typography variant="body" tone="muted" className="wrap-anywhere">
              {user.email}
            </Typography>
            <Typography
              variant="metadata"
              tone="muted"
              className="wrap-anywhere"
            >
              Mã tài khoản {user.user_code}
            </Typography>
          </div>
          <Badge variant="secondary">
            {user.role === "shop_owner"
              ? "Chủ cửa hàng"
              : user.role === "administrator"
                ? "Quản trị viên"
                : "Khách hàng"}
          </Badge>
        </div>
      </Surface>

      <Tabs key={defaultTab} defaultValue={defaultTab}>
        <TabsList
          aria-label="Cài đặt tài khoản"
          variant="line"
          className="grid w-full auto-cols-fr grid-flow-col sm:w-fit"
        >
          <TabsTrigger value="profile">
            <UserRoundIcon /> Hồ sơ
          </TabsTrigger>
          <TabsTrigger value="security">
            <KeyRoundIcon /> Bảo mật
          </TabsTrigger>
          {user.role === "customer" ? (
            <TabsTrigger value="seller">
              <StoreIcon /> Bán hàng
            </TabsTrigger>
          ) : null}
        </TabsList>

        <TabsContent className="pt-4" value="profile">
          <div className="grid items-start gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle as="h2">Thông tin cá nhân</CardTitle>
                  <CardDescription>
                    Thông tin dùng để liên hệ và hiển thị trên tài khoản.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ProfileInfoForm user={user} />
                </CardContent>
              </Card>
            </div>
            <Card>
              <CardHeader>
                <CardTitle as="h2">Ảnh đại diện</CardTitle>
                <CardDescription>
                  Chọn ảnh dùng cho hồ sơ và tin nhắn của bạn.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <AvatarForm />
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent className="pt-4" value="security">
          <Card className="max-w-2xl">
            <CardHeader>
              <CardTitle as="h2">Đổi mật khẩu</CardTitle>
              <CardDescription>
                Dùng mật khẩu mới đúng định dạng và không chia sẻ với người
                khác.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <PasswordForm />
            </CardContent>
          </Card>
        </TabsContent>

        {user.role === "customer" ? (
          <TabsContent className="pt-4" value="seller">
            <Card className="max-w-3xl">
              <CardHeader>
                <CardTitle as="h2">Đăng ký trở thành người bán</CardTitle>
                <CardDescription>
                  Gửi thông tin cửa hàng để quản trị viên xem xét và kích hoạt.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ShopOwnerUpgradeForm user={user} />
              </CardContent>
            </Card>
          </TabsContent>
        ) : null}
      </Tabs>
    </div>
  )
}
