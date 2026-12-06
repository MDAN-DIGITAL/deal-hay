import { MARKETPLACE_PRODUCT_GRID_CLASS_NAME } from "@/components/layout/site-container"
import { Skeleton } from "@/components/ui/skeleton"
import { Card, CardContent } from "@/components/ui/card"

export default function Loading() {
  return (
    <div
      className="space-y-8"
      role="status"
      aria-label="Đang tải nội dung"
      aria-busy="true"
    >
      <div className="space-y-2">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-10 w-72 max-w-full" />
      </div>
      <Skeleton className="h-48 w-full md:h-64" />
      <div className={MARKETPLACE_PRODUCT_GRID_CLASS_NAME}>
        {Array.from({ length: 5 }).map((_, index) => (
          <Card size="sm" key={index}>
            <CardContent>
              <Skeleton className="aspect-square w-full" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-5 w-1/2" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
