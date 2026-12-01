"use client"

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowRightIcon, PauseIcon, PlayIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardTitle,
} from "@/components/ui/card"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel"
import { cn } from "@/lib/utils"
import { catalogUrl } from "@/modules/public/lib/catalog-url"

const ROTATION_INTERVAL_MS = 6_000
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)"
const carouselOptions = {
  loop: true,
  breakpoints: { [REDUCED_MOTION_QUERY]: { duration: 0 } },
}

const banners = [
  {
    eyebrow: "Khám phá cùng Deal Hay",
    title: "Mua sắm thông minh, tiết kiệm hơn",
    description: "Chọn sản phẩm và áp dụng ưu đãi do cửa hàng cung cấp.",
    action: "Khám phá sản phẩm",
    href: "#san-pham",
    image: "/dealhay-home-banner.webp",
  },
  {
    eyebrow: "Kết nối với cửa hàng",
    title: "Khám phá các gian hàng",
    description:
      "Xem thông tin cửa hàng và tìm sản phẩm đang bán tại từng gian hàng.",
    action: "Xem gian hàng",
    href: "/shops",
    image: "/dealhay-banner-shops.webp",
  },
  {
    eyebrow: "Thêm lựa chọn, thêm ưu đãi",
    title: "Ưu đãi từ các gian hàng",
    description: "Duyệt sản phẩm đang giảm giá để tìm món phù hợp.",
    action: "Xem sản phẩm giảm giá",
    href: catalogUrl({ filters: { onSale: true } }),
    image: "/dealhay-banner-offers.webp",
  },
]

function subscribeToMotionPreference(change: () => void) {
  const preference = window.matchMedia(REDUCED_MOTION_QUERY)
  preference.addEventListener("change", change)
  return () => preference.removeEventListener("change", change)
}

export function HomeBannerCarousel() {
  const [api, setApi] = useState<CarouselApi>()
  const [playback, setPlayback] = useState<boolean>()
  const [isHovered, setIsHovered] = useState(false)
  const dragging = useRef(false)

  const reduceMotion = useSyncExternalStore(
    subscribeToMotionPreference,
    () => window.matchMedia(REDUCED_MOTION_QUERY).matches,
    () => false
  )
  const subscribeToSlide = useCallback(
    (change: () => void) => {
      if (!api) return () => {}
      api.on("select", change).on("reInit", change)
      return () => {
        api.off("select", change).off("reInit", change)
      }
    },
    [api]
  )
  const selectedSlide = useSyncExternalStore(
    subscribeToSlide,
    () => api?.selectedScrollSnap() ?? 0,
    () => 0
  )
  const playing = playback ?? !reduceMotion
  const shouldRotate = playing && !isHovered

  useEffect(() => {
    if (!api) return

    let timer: number | undefined
    const stop = () => window.clearTimeout(timer)
    const schedule = () => {
      stop()
      if (shouldRotate && !document.hidden && !dragging.current) {
        timer = window.setTimeout(() => api.scrollNext(), ROTATION_INTERVAL_MS)
      }
    }
    const pauseDrag = () => {
      dragging.current = true
      stop()
    }
    const resumeAfterDrag = () => {
      dragging.current = false
      schedule()
    }

    api.on("select", schedule).on("reInit", schedule)
    api.on("pointerDown", pauseDrag).on("pointerUp", resumeAfterDrag)
    document.addEventListener("visibilitychange", schedule)
    schedule()

    return () => {
      stop()
      api.off("select", schedule).off("reInit", schedule)
      api.off("pointerDown", pauseDrag).off("pointerUp", resumeAfterDrag)
      document.removeEventListener("visibilitychange", schedule)
    }
  }, [api, shouldRotate])

  return (
    <Card className="gap-0 border-primary/15 bg-accent/60 py-0">
      <h1 className="sr-only">Mua sắm trên Deal Hay</h1>
      <Carousel
        aria-label="Giới thiệu Deal Hay"
        opts={carouselOptions}
        setApi={setApi}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onFocusCapture={(event) => {
          if (event.target.matches(":focus-visible")) {
            setPlayback(false)
          }
        }}
      >
        <div className="absolute inset-x-0 bottom-3 z-10 flex items-center justify-between gap-2 px-5 sm:px-8">
          <span
            aria-hidden="true"
            className="text-xs font-medium text-muted-foreground tabular-nums"
          >
            0{selectedSlide + 1} / 0{banners.length}
          </span>
          <div
            className="flex items-center gap-0.5"
            role="group"
            aria-label="Chọn banner"
          >
            <Button
              aria-label={
                playing ? "Tạm dừng tự chuyển banner" : "Bật tự chuyển banner"
              }
              disabled={!api}
              size="icon-sm"
              type="button"
              variant="ghost"
              onClick={() => {
                setPlayback(!playing)
                if (!playing) setIsHovered(false)
              }}
            >
              {playing ? (
                <PauseIcon aria-hidden="true" />
              ) : (
                <PlayIcon aria-hidden="true" />
              )}
            </Button>
            <CarouselPrevious
              aria-label="Banner trước"
              className="static m-0"
              variant="ghost"
            />
            {banners.map((banner, index) => (
              <Button
                key={banner.title}
                aria-current={index === selectedSlide ? "true" : undefined}
                aria-label={`Xem banner ${banner.title}`}
                className="w-6"
                disabled={!api}
                size="icon-sm"
                type="button"
                variant="ghost"
                onClick={() => api?.scrollTo(index)}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "h-1.5 rounded-full",
                    index === selectedSlide
                      ? "w-5 bg-primary"
                      : "w-2 bg-muted-foreground/50"
                  )}
                />
              </Button>
            ))}
            <CarouselNext
              aria-label="Banner tiếp theo"
              className="static m-0"
              variant="ghost"
            />
          </div>
        </div>
        <CarouselContent
          className="ml-0"
          aria-live={shouldRotate ? "off" : "polite"}
        >
          {banners.map((banner, index) => (
            <CarouselItem
              key={banner.title}
              aria-label={`${index + 1} / ${banners.length}`}
              className="flex pl-0"
              inert={index !== selectedSlide}
            >
              <CardContent className="grid min-h-72 w-full items-center gap-4 px-5 pt-6 pb-16 sm:grid-cols-[minmax(0,1fr)_minmax(0,0.65fr)] sm:gap-6 sm:px-8 lg:min-h-76">
                <div className="min-w-0 space-y-3">
                  <p className="text-xs font-semibold tracking-wide text-primary">
                    {banner.eyebrow}
                  </p>
                  <CardTitle
                    as="h2"
                    className="max-w-xl text-2xl leading-tight text-balance sm:text-3xl lg:text-4xl"
                  >
                    {banner.title}
                  </CardTitle>
                  <CardDescription className="max-w-md leading-relaxed sm:text-base">
                    {banner.description}
                  </CardDescription>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <Button
                      nativeButton={false}
                      render={<Link href={banner.href} />}
                    >
                      {banner.action}
                      <ArrowRightIcon aria-hidden="true" />
                    </Button>
                    {index === 0 ? (
                      <Button
                        nativeButton={false}
                        render={<Link href="/shops" />}
                        variant="ghost"
                      >
                        Xem gian hàng
                      </Button>
                    ) : null}
                  </div>
                </div>
                <div className="relative hidden h-44 w-full max-w-88 justify-self-end sm:block lg:h-52">
                  <Image
                    src={banner.image}
                    alt=""
                    fill
                    loading={index === 0 ? "eager" : "lazy"}
                    fetchPriority={index === 0 ? "high" : undefined}
                    unoptimized
                    className="object-contain"
                  />
                </div>
              </CardContent>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
    </Card>
  )
}
