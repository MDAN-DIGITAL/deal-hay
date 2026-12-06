"use client"

import { useState, type RefObject } from "react"
import { SmileIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Typography } from "@/components/ui/typography"

const EMOJI = [
  ["😀", "Vui vẻ"],
  ["😃", "Cười tươi"],
  ["😄", "Rất vui"],
  ["😁", "Cười rạng rỡ"],
  ["😆", "Cười lớn"],
  ["😂", "Cười ra nước mắt"],
  ["🤣", "Cười lăn lộn"],
  ["😊", "Mỉm cười"],
  ["😉", "Nháy mắt"],
  ["😍", "Yêu thích"],
  ["🥰", "Trìu mến"],
  ["😘", "Gửi nụ hôn"],
  ["😎", "Đeo kính râm"],
  ["🤔", "Suy nghĩ"],
  ["😅", "Cười ngượng"],
  ["🥹", "Xúc động"],
  ["😢", "Buồn"],
  ["😭", "Khóc"],
  ["😮", "Ngạc nhiên"],
  ["😴", "Buồn ngủ"],
  ["👍", "Đồng ý"],
  ["👎", "Không đồng ý"],
  ["👏", "Vỗ tay"],
  ["🙌", "Hoan hô"],
  ["🙏", "Cảm ơn"],
  ["🤝", "Bắt tay"],
  ["👋", "Vẫy tay"],
  ["👌", "Được rồi"],
  ["❤️", "Trái tim"],
  ["💖", "Trái tim lấp lánh"],
  ["💯", "Một trăm điểm"],
  ["🔥", "Ngọn lửa"],
  ["🎉", "Chúc mừng"],
  ["✨", "Lấp lánh"],
  ["✅", "Hoàn thành"],
  ["🌟", "Ngôi sao"],
  ["🎁", "Quà tặng"],
  ["🛍️", "Mua sắm"],
  ["📦", "Kiện hàng"],
  ["🚚", "Giao hàng"],
] as const

export function ChatEmojiPicker({
  disabled,
  focusTarget,
  onSelect,
}: {
  disabled?: boolean
  focusTarget: RefObject<HTMLTextAreaElement | null>
  onSelect: (emoji: string) => void
}) {
  const [open, setOpen] = useState(false)

  return (
    <Popover open={open && !disabled} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            aria-label="Chọn emoji"
            tooltip="Chọn emoji"
            disabled={disabled}
            size="icon"
            type="button"
            variant="ghost"
          />
        }
      >
        <SmileIcon />
      </PopoverTrigger>
      <PopoverContent
        align="start"
        finalFocus={focusTarget}
        side="top"
        size="wide"
      >
        <PopoverTitle>Emoji</PopoverTitle>
        <div className="grid grid-cols-6 gap-1 sm:grid-cols-8">
          {EMOJI.map(([emoji, label]) => (
            <Button
              key={emoji}
              variant="ghost"
              size="icon-sm"
              aria-label={label}
              tooltip={label}
              disabled={disabled}
              title={label}
              type="button"
              onClick={() => {
                if (disabled) return
                onSelect(emoji)
                setOpen(false)
              }}
            >
              <Typography as="span" variant="store" aria-hidden="true">
                {emoji}
              </Typography>
            </Button>
          ))}
        </div>
        <PopoverDescription>
          Emoji hiển thị theo hệ điều hành. Mở bàn phím emoji hệ thống bằng
          Windows + . hoặc Ctrl + ⌘ + Space trên macOS; điện thoại dùng phím
          emoji trên bàn phím.
        </PopoverDescription>
      </PopoverContent>
    </Popover>
  )
}
