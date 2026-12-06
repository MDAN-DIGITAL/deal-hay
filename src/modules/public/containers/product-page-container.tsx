"use client"

import { useApiQuery, QueryPlaceholder } from "@/hooks/use-api-query"
import Link from "next/link"
import {
  MessageSquareTextIcon,
  ThumbsDownIcon,
  ThumbsUpIcon,
} from "lucide-react"

import { getProduct } from "@/api/catalog/queries"
import { ImagePreview } from "@/components/image-preview"
import { EmptyState } from "@/components/layout/empty-state"
import { MARKETPLACE_PRODUCT_GRID_CLASS_NAME } from "@/components/layout/site-container"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Surface } from "@/components/ui/surface"
import { Typography } from "@/components/ui/typography"
import { UserAvatar } from "@/components/user-avatar"
import { formatDate } from "@/lib/format"
import {
  absoluteSiteUrl,
  productPath,
  productStructuredData,
  serializeJsonLd,
} from "@/lib/seo"
import { ProductCard } from "@/modules/public/components/product-card"
import { ProductDescriptionContent } from "@/modules/public/components/product-description-content"
import { ProductGallery } from "@/modules/public/components/product-gallery"
import { ProductInteractions } from "@/modules/public/components/product-interactions"

export function ProductPageContainer({
  shopUserCode,
  productSlug,
  initialDiscountCode,
  initialShopCouponCode,
  initialVariantId,
}: {
  shopUserCode: string
  productSlug: string
  initialDiscountCode?: string
  initialShopCouponCode?: string
  initialVariantId?: string
}) {
  const { data, error } = useApiQuery(
    JSON.stringify(["product", shopUserCode, productSlug]),
    () => getProduct(shopUserCode, productSlug),
    { revalidateOnMount: false }
  )
  if (!data) return <QueryPlaceholder error={error} />

  const canonical = absoluteSiteUrl(productPath(shopUserCode, productSlug))

  return (
    <div className="min-w-0 space-y-10" data-catalog-content="ready">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(productStructuredData(data, canonical)),
        }}
      />
      <Breadcrumb>
        <BreadcrumbList className="min-w-0">
          <BreadcrumbItem>
            <BreadcrumbLink render={<Link href="/" />}>
              Trang chủ
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem className="max-w-full min-w-0">
            <BreadcrumbLink
              className="truncate"
              render={<Link href={`/shops/${shopUserCode}`} />}
            >
              {data.shop.name}
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="max-w-52 truncate">
              {data.product.name}
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-start lg:gap-8">
        <ProductGallery
          key={data.product.id}
          imageUrl={data.product.image_url}
          images={data.product.images}
          name={data.product.name}
          videoUrl={data.product.video_url}
        />
        <ProductInteractions
          shop={data.shop}
          product={data.product}
          canReview={data.canReview}
          hasReview={Boolean(data.viewerReview)}
          viewerReview={data.viewerReview}
          initialDiscountCode={initialDiscountCode}
          initialShopCouponCode={initialShopCouponCode}
          initialVariantId={initialVariantId}
        />
      </section>

      <nav aria-label="Chi tiết sản phẩm" className="flex flex-wrap gap-2">
        <Button
          nativeButton={false}
          render={<Link href="#chi-tiet-san-pham" />}
          variant="outline"
        >
          Mô tả sản phẩm
        </Button>
        <Button
          nativeButton={false}
          render={<Link href="#danh-gia" />}
          variant="outline"
        >
          Đánh giá ({data.reviewSummary.total_count})
        </Button>
        {data.relatedProducts.length > 0 ? (
          <Button
            nativeButton={false}
            render={<Link href="#san-pham-lien-quan" />}
            variant="outline"
          >
            Sản phẩm liên quan
          </Button>
        ) : null}
      </nav>

      <section className="grid min-w-0 items-start gap-6 lg:grid-cols-3">
        <Card
          id="chi-tiet-san-pham"
          className="scroll-mt-36 md:scroll-mt-28 lg:col-span-2"
        >
          <CardHeader>
            <Typography as="h2" variant="section">
              Mô tả sản phẩm
            </Typography>
          </CardHeader>
          <CardContent>
            <ProductDescriptionContent product={data.product} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <Typography as="h2" variant="section">
              Đánh giá tổng quan
            </Typography>
            <CardDescription>
              {data.reviewSummary.total_count} lượt đánh giá đã xác thực
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              <Surface variant="muted" className="text-center">
                <ThumbsUpIcon
                  aria-hidden="true"
                  className="mx-auto mb-2 size-5"
                />
                <Typography variant="store">
                  {data.reviewSummary.likes_count}
                </Typography>
                <Typography variant="metadata" tone="muted">
                  Hài lòng
                </Typography>
              </Surface>
              <Surface variant="muted" className="text-center">
                <ThumbsDownIcon
                  aria-hidden="true"
                  className="mx-auto mb-2 size-5"
                />
                <Typography variant="store">
                  {data.reviewSummary.dislikes_count}
                </Typography>
                <Typography variant="metadata" tone="muted">
                  Chưa hài lòng
                </Typography>
              </Surface>
            </div>
          </CardContent>
        </Card>
      </section>

      <section
        id="danh-gia"
        className="scroll-mt-36 space-y-4 md:scroll-mt-28"
        aria-labelledby="reviews-heading"
      >
        <Typography as="h2" variant="section" id="reviews-heading">
          Đánh giá sản phẩm
        </Typography>
        {data.reviews.length > 0 ? (
          <div className="grid min-w-0 items-start gap-4 md:grid-cols-2">
            {data.reviews.map((review) => (
              <Card key={review.id} size="sm">
                <CardHeader>
                  <div className="flex min-w-0 items-center gap-3">
                    <UserAvatar
                      name={review.customer.name}
                      src={review.customer.avatar_url}
                    />
                    <div className="min-w-0">
                      <CardTitle as="h3" className="wrap-anywhere">
                        {review.customer.name}
                      </CardTitle>
                      <CardDescription>
                        {formatDate(review.created_at)}
                      </CardDescription>
                    </div>
                  </div>
                  <Badge
                    variant={
                      review.reaction === "like" ? "secondary" : "outline"
                    }
                  >
                    {review.reaction === "like" ? (
                      <ThumbsUpIcon />
                    ) : (
                      <ThumbsDownIcon />
                    )}
                    {review.reaction === "like" ? "Hài lòng" : "Chưa hài lòng"}
                  </Badge>
                </CardHeader>
                <CardContent>
                  <Typography
                    variant="body"
                    className="wrap-anywhere whitespace-pre-wrap"
                  >
                    {review.content}
                  </Typography>
                  {review.image_url ? (
                    <ImagePreview
                      alt={`Ảnh đánh giá của ${review.customer.name}`}
                      className="mt-2 w-full"
                      fallbackLabel="Không thể tải ảnh đánh giá"
                      sizes="(max-width: 768px) 100vw, 50vw"
                      src={review.image_url}
                      thumbnailClassName="aspect-video w-full"
                    />
                  ) : null}
                  {review.shop_reply ? (
                    <>
                      <Separator />
                      <Surface variant="muted" padding="sm">
                        <Typography
                          variant="metadata"
                          tone="primary"
                          className="mb-1 flex items-center gap-1.5"
                        >
                          <MessageSquareTextIcon
                            aria-hidden="true"
                            className="size-3.5"
                          />{" "}
                          Phản hồi từ cửa hàng
                        </Typography>
                        <Typography
                          variant="body"
                          tone="muted"
                          className="wrap-anywhere whitespace-pre-wrap"
                        >
                          {review.shop_reply}
                        </Typography>
                      </Surface>
                    </>
                  ) : null}
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <EmptyState
            title="Chưa có đánh giá"
            description="Hãy là người đầu tiên chia sẻ trải nghiệm về sản phẩm này."
          />
        )}
      </section>

      {data.relatedProducts.length > 0 ? (
        <section
          id="san-pham-lien-quan"
          className="scroll-mt-36 space-y-4 md:scroll-mt-28"
        >
          <Typography as="h2" variant="section">
            Sản phẩm liên quan
          </Typography>
          <div className={MARKETPLACE_PRODUCT_GRID_CLASS_NAME}>
            {data.relatedProducts.map((product) => (
              <ProductCard
                key={product.id}
                cartShopCode={data.shop.code}
                href={productPath(shopUserCode, product.slug)}
                product={product}
              />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  )
}
