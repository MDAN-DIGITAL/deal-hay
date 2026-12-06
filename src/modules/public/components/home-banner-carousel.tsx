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
import { ArrowRightIcon, CircleIcon, PauseIcon, PlayIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel"
import { Typography } from "@/components/ui/typography"
import { catalogUrl } from "@/modules/public/lib/catalog-url"

const ROTATION_INTERVAL_MS = 6_000
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)"
const carouselOptions = {
  loop: true,
  breakpoints: { [REDUCED_MOTION_QUERY]: { duration: 0 } },
}

const banners = [
  {
    title: "Mua sắm từ các gian hàng DealHay",
    description: "Tìm sản phẩm phù hợp và xem ưu đãi từ từng gian hàng.",
    action: "Khám phá sản phẩm",
    href: "#san-pham",
    image: "/dealhay-home-banner.webp",
  },
  {
    title: "Khám phá các gian hàng",
    description:
      "Xem thông tin cửa hàng và tìm sản phẩm đang bán tại từng gian hàng.",
    action: "Xem gian hàng",
    href: "/shops?view=discover",
    image: "/dealhay-banner-shops.webp",
  },
  {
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
    <Card variant="hero">
      <h1 className="sr-only">Mua sắm trên DealHay</h1>
      <Carousel
        aria-label="Khám phá DealHay"
        opts={carouselOptions}
        setApi={setApi}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onFocusCapture={(event) => {
          if (event.target.matches(":focus-visible")) setPlayback(false)
        }}
      >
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
              <CardContent className="grid w-full items-center gap-4 md:grid-cols-2 md:gap-8">
                <div className="min-w-0 space-y-4">
                  <Typography
                    as="h2"
                    variant="hero"
                    className="max-w-xl text-balance"
                  >
                    {banner.title}
                  </Typography>
                  <Typography variant="body" tone="muted" className="max-w-md">
                    {banner.description}
                  </Typography>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      nativeButton={false}
                      render={<Link href={banner.href} />}
                    >
                      {banner.action}
                      <ArrowRightIcon aria-hidden="true" />
                    </Button>
                  </div>
                </div>
                <div className="relative h-28 w-full max-w-lg justify-self-center sm:h-40 md:h-56 lg:h-64">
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

        <div className="flex justify-center px-4 py-2 md:justify-end md:px-8 lg:px-12">
          <div
            className="flex items-center"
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
              className="static"
              variant="ghost"
            />
            {banners.map((banner, index) => (
              <Button
                key={banner.title}
                aria-current={index === selectedSlide ? "true" : undefined}
                aria-label={`Xem banner ${banner.title}`}
                disabled={!api}
                size="icon-sm"
                type="button"
                variant={index === selectedSlide ? "secondary" : "ghost"}
                onClick={() => api?.scrollTo(index)}
              >
                <CircleIcon
                  aria-hidden="true"
                  className={
                    index === selectedSlide ? "size-2 fill-current" : "size-2"
                  }
                />
              </Button>
            ))}
            <CarouselNext
              aria-label="Banner tiếp theo"
              className="static"
              variant="ghost"
            />
          </div>
        </div>
      </Carousel>
    </Card>
  )
}
