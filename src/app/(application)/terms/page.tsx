import type { Metadata } from "next"
import Link from "next/link"

import { Surface } from "@/components/ui/surface"
import { Typography } from "@/components/ui/typography"
import { BRAND_OPEN_GRAPH_IMAGE, BRAND_TWITTER_IMAGE } from "@/lib/seo"

export const metadata: Metadata = {
  title: "Điều khoản sử dụng",
  description:
    "Các điều khoản về tài khoản, mua bán, ưu đãi, đánh giá và hỗ trợ trên Deal Hay.",
  alternates: { canonical: "/terms" },
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: "/terms",
    siteName: "Deal Hay",
    title: "Điều khoản sử dụng | Deal Hay",
    description:
      "Các điều khoản về tài khoản, mua bán, ưu đãi, đánh giá và hỗ trợ trên Deal Hay.",
    images: [BRAND_OPEN_GRAPH_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "Điều khoản sử dụng | Deal Hay",
    description:
      "Các điều khoản về tài khoản, mua bán, ưu đãi, đánh giá và hỗ trợ trên Deal Hay.",
    images: [BRAND_TWITTER_IMAGE],
  },
}

export default function TermsPage() {
  return (
    <Surface
      render={<article />}
      padding="lg"
      className="mx-auto max-w-3xl space-y-8 leading-7"
    >
      <Typography as="h1" variant="page">
        Điều khoản sử dụng Deal Hay
      </Typography>
      <section className="space-y-2">
        <Typography as="h2" variant="section">
          1. Tài khoản
        </Typography>
        <p>
          Bạn cần cung cấp thông tin liên hệ chính xác, bảo mật mật khẩu và chịu
          trách nhiệm về hoạt động trên tài khoản của mình. Không sử dụng tài
          khoản của người khác hoặc giả mạo cá nhân, cửa hàng.
        </p>
      </section>
      <section className="space-y-2">
        <Typography as="h2" variant="section">
          2. Thông tin sản phẩm và đặt hàng
        </Typography>
        <p>
          Người bán chịu trách nhiệm về mô tả, hình ảnh, giá bán, tồn kho và khả
          năng giao hàng của sản phẩm. Người mua cần kiểm tra sản phẩm, giá,
          điều kiện ưu đãi và địa chỉ nhận hàng trước khi xác nhận đơn.
        </p>
        <p>
          Ưu đãi có thể kèm điều kiện được hiển thị trong quá trình đặt hàng.
          Giá và tổng tiền ở bước xác nhận là thông tin bạn cần kiểm tra trước
          khi đặt.
        </p>
        <p>
          Mã giảm giá đã có dành cho tài khoản nhận mã và sản phẩm được ghi trên
          mã. Bạn có thể dùng mã trong mục Mã giảm giá trước ngày hết hạn. Có
          thể cộng nhiều mã của cùng sản phẩm để giảm tiền hàng đến 0đ. Mỗi mã
          chỉ áp dụng một lần cho một đơn hàng; mã chưa cần dùng khi tiền hàng
          đã về 0đ được giữ lại. Mức giảm và hạn dùng được hiển thị trên mã.
        </p>
        <p>
          Mã ưu đãi từ shop do cửa hàng tạo và tài trợ, áp dụng theo sản phẩm,
          thời hạn, hạn mức và điều kiện của từng mã. Điều kiện áp dụng và mức
          giảm được hiển thị trước khi bạn xác nhận đơn hàng.
        </p>
      </section>
      <section className="space-y-2">
        <Typography as="h2" variant="section">
          3. Nội dung, đánh giá và trao đổi
        </Typography>
        <p>
          Chỉ đăng nội dung bạn có quyền sử dụng. Không đăng thông tin sai sự
          thật, nội dung vi phạm quyền của người khác, spam hoặc sử dụng tin
          nhắn để quấy rối. Đánh giá sản phẩm phải dựa trên giao dịch và trải
          nghiệm thực tế của bạn.
        </p>
      </section>
      <section className="space-y-2">
        <Typography as="h2" variant="section">
          4. Xử lý vi phạm và hỗ trợ
        </Typography>
        <p>
          Deal Hay có thể xem xét nội dung bị báo cáo, gỡ nội dung hoặc khóa tài
          khoản, gian hàng vi phạm. Khi cần hỗ trợ về tài khoản, sản phẩm hoặc
          giao dịch, hãy sử dụng chức năng hỗ trợ, phản ánh hoặc nhắn tin trong
          hệ thống và cung cấp thông tin liên quan.
        </p>
      </section>
      <p>
        Việc xử lý thông tin của bạn được trình bày tại{" "}
        <Link className="text-primary underline" href="/privacy">
          Chính sách bảo mật
        </Link>
        .
      </p>
      <Link className="inline-block text-primary underline" href="/sign-up">
        Quay lại đăng ký
      </Link>
    </Surface>
  )
}
