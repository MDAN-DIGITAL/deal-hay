"use client"

import {
  PlayIcon,
  BellOffIcon,
  BellIcon,
  Volume2Icon,
  VolumeXIcon,
} from "lucide-react"
import type { RefObject } from "react"
import { toast } from "sonner"

import { useRealtime } from "@/components/realtime-provider"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Surface } from "@/components/ui/surface"
import { Typography } from "@/components/ui/typography"

const settingsTitle = "Âm thanh và thông báo"
const settingsDescription = "Nhận tin nhắn và thông báo mới trên thiết bị này."

export function NotificationSoundToggle() {
  const { notificationSoundEnabled } = useRealtime()

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            aria-label="Cài đặt âm thanh và thông báo"
            tooltip="Cài đặt âm thanh và thông báo"
            size="icon"
            title="Cài đặt âm thanh và thông báo"
            variant="ghost"
          />
        }
      >
        {notificationSoundEnabled ? <Volume2Icon /> : <VolumeXIcon />}
      </PopoverTrigger>
      <PopoverContent align="end" collisionPadding={12} size="wide">
        <PopoverHeader>
          <PopoverTitle>{settingsTitle}</PopoverTitle>
          <PopoverDescription>{settingsDescription}</PopoverDescription>
        </PopoverHeader>
        <NotificationSoundSettings />
      </PopoverContent>
    </Popover>
  )
}

export function NotificationSoundDialog({
  open,
  onOpenChange,
  finalFocus,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  finalFocus: RefObject<HTMLElement | null>
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent finalFocus={finalFocus}>
        <DialogHeader className="pr-8">
          <DialogTitle>{settingsTitle}</DialogTitle>
          <DialogDescription>{settingsDescription}</DialogDescription>
        </DialogHeader>
        <NotificationSoundSettings />
      </DialogContent>
    </Dialog>
  )
}

function NotificationSoundSettings() {
  const {
    notificationSoundEnabled,
    toggleNotificationSound,
    testNotificationSound,
    soundReady,
    backgroundNotifications: background,
  } = useRealtime()

  return (
    <>
      <Surface variant="inset" padding="sm" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Typography as="h3" variant="product">
            Âm báo DealHay
          </Typography>
          <Button
            startIcon={
              notificationSoundEnabled ? <VolumeXIcon /> : <Volume2Icon />
            }
            type="button"
            size="sm"
            variant="outline"
            aria-pressed={notificationSoundEnabled}
            onClick={toggleNotificationSound}
          >
            {notificationSoundEnabled ? "Tắt âm thanh" : "Bật âm thanh"}
          </Button>
        </div>
        <Typography variant="metadata" tone="muted">
          {notificationSoundEnabled
            ? soundReady
              ? "Âm báo đã sẵn sàng cho tin nhắn và thông báo mới."
              : "Bấm Nghe thử để kích hoạt âm báo trên trình duyệt."
            : "Âm báo DealHay đang tắt."}
        </Typography>
        <Button
          startIcon={<PlayIcon />}
          type="button"
          size="sm"
          variant="secondary"
          disabled={!notificationSoundEnabled}
          onClick={() => {
            void testNotificationSound().then((played) => {
              if (!played)
                toast.info(
                  "Chưa phát được âm báo. Hãy kiểm tra âm lượng thiết bị rồi thử lại."
                )
            })
          }}
        >
          Nghe thử
        </Button>
      </Surface>
      <Surface variant="inset" padding="sm" className="space-y-3">
        <Typography as="h3" variant="product">
          Thông báo khi rời web
        </Typography>
        <Typography variant="metadata" tone="muted">
          {background.installRequired
            ? "Trên iPhone/iPad: Chia sẻ → Thêm vào Màn hình chính, mở Deal Hay từ biểu tượng rồi bật thông báo."
            : !background.supported
              ? "Trình duyệt này chưa hỗ trợ thông báo nền."
              : !background.configured
                ? "Thông báo khi đóng web chưa được máy chủ bật."
                : background.permission === "denied"
                  ? "Quyền thông báo đang bị chặn. Hãy cho phép lại trong cài đặt trình duyệt."
                  : background.enabled
                    ? "Đang bật. Khi đóng tab, thông báo sẽ hiện dưới dạng thẻ im lặng."
                    : "Bấm Bật và chọn Cho phép để nhận khi dùng ứng dụng khác."}
        </Typography>
        <Button
          startIcon={background.enabled ? <BellOffIcon /> : <BellIcon />}
          type="button"
          size="sm"
          variant={background.enabled ? "outline" : "default"}
          disabled={
            background.loading ||
            (!background.enabled &&
              (!background.supported ||
                background.installRequired ||
                !background.configured ||
                background.permission === "denied"))
          }
          onClick={() => {
            if (background.enabled) void background.disable()
            else void background.enable()
          }}
        >
          {background.loading
            ? "Đang cập nhật..."
            : background.enabled
              ? "Tắt thông báo nền"
              : "Bật thông báo nền"}
        </Button>
        {background.error ? (
          <Typography variant="metadata" tone="destructive" role="alert">
            {background.error}
          </Typography>
        ) : null}
      </Surface>
    </>
  )
}
