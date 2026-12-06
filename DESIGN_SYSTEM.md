# Design System DealHay

Áp dụng cho mọi lần tạo hoặc sửa UI trong frontend DealHay. Giao diện mua sắm theo phong cách Modern Minimalist Marketplace, ưu tiên hình ảnh sản phẩm, giá và thao tác mua hàng. Dùng bề mặt phẳng, khoảng trắng, viền nhẹ và màu cam có chủ đích để làm rõ thứ tự ưu tiên. Giữ một CTA chính cho mỗi quyết định, dùng Lucide cho biểu tượng và hạn chế bóng đổ cùng các lớp thẻ lồng nhau. Dành kiểu bo tròn hoàn toàn cho vai trò phù hợp như bộ lọc dạng pill và avatar.

**Light Mode Only.** Giao diện dùng một bảng màu sáng từ `:root`. Áp dụng cùng bảng màu cho mọi route, lớp nổi và thông báo. Giữ một theme xuyên suốt khi thêm component hoặc cập nhật shadcn/ui.

## Cấu trúc frontend và trách nhiệm styling

| Vị trí | Trách nhiệm |
| --- | --- |
| `src/app/globals.css` | Nguồn token toàn cục. Khai báo giá trị ở `:root` và ánh xạ semantic utilities qua `@theme inline`. |
| `src/components/ui/` | Nền tảng shadcn/ui dựa trên Base UI. Định nghĩa kiểu hiển thị, size, variant và trạng thái tương tác của primitive. |
| `src/components/` | Thành phần ghép dùng lại giữa các domain, như `MediaImage`. |
| `src/components/layout/` | Khung trang, header, footer, điều hướng, container và các trạng thái dùng chung theo trang. |
| `src/modules/<domain>/` | UI theo nghiệp vụ, xử lý sự kiện, trạng thái và ghép component trong các `components/` và `containers/` hiện có. |
| `src/app/` | Routing, layout theo route, lấy dữ liệu tại điểm vào phù hợp và ghép trang. |

Trước khi sửa UI, đọc cấu hình shadcn, token toàn cục, primitive liên quan và các nơi đang dùng chúng. Dự án dùng Tailwind CSS cấu hình từ CSS và import primitive qua `@/components/ui/*`. Khi bổ sung hoặc cập nhật component từ shadcn, kiểm tra diff để giữ các tùy chỉnh và API mà frontend đang dùng. [Cấu hình shadcn](components.json) · [Token toàn cục](src/app/globals.css)

- Dùng `variant`, `size` và các slot hoặc prop hiện có. Khi cần một kiểu dùng lại, thêm vào primitive gốc và dùng CVA nếu component đã sử dụng CVA. Giữ màu, viền, bo góc, bóng đổ, chữ, padding, chiều cao, hover, focus, disabled và animation của primitive tại nơi định nghĩa component.
- Ở page, layout và module, dùng `className` cho bố cục bên ngoài như grid, flex, căn chỉnh, chiều rộng theo container, breakpoint, vị trí, gap và margin. Đặt wrapper bố cục khi cần. Thay các ghi đè kiểu hiển thị bằng API của primitive, kể cả khi ghi đè qua selector, inline style, giá trị Tailwind tùy ý, màu hardcode, `!important` hoặc CSS riêng của feature.
- Giữ semantic HTML cho vùng nội dung và điều hướng. Với `Button` trình bày một liên kết Next.js, dùng API Base UI `render={<Link href={href} />}` cùng `nativeButton={false}`. [Button](src/components/ui/button.tsx)

```tsx
import { Button } from "@/components/ui/button"

export function CartAction({ onAddToCart }: { onAddToCart: () => void }) {
  return (
    <Button type="button" variant="default" size="lg" onClick={onAddToCart}>
      Thêm vào giỏ hàng
    </Button>
  )
}
```

## Token và bố cục

### Màu sắc

Dùng semantic utilities như `bg-background`, `bg-card`, `bg-muted`, `text-foreground`, `text-muted-foreground`, `text-primary`, `border-border` và `ring-ring`. Dùng token theo cặp nền và chữ tương ứng, ví dụ `bg-primary` với `text-primary-foreground` hoặc `bg-action` với `text-action-foreground`. Bảng dưới là định hướng để chuẩn hóa giá trị trong CSS toàn cục.

| Vai trò | Token hoặc cách dùng | Màu định hướng |
| --- | --- | --- |
| Nền trang và bề mặt | `--background` và `--card` | `#F8FAFC` và `#FFFFFF` |
| Nội dung và thông tin phụ | `--foreground` và `--muted-foreground` | `#111827` và `#5F6F84` |
| Cam nhận diện | Điểm nhấn thương hiệu, kiểm tra tương phản theo cách phối màu | `#EA580C` |
| Link, chữ và icon nhấn mạnh | `--primary` | `#C2410C` |
| CTA chính và tin nhắn gửi | `--action` đi với `--action-foreground` | `#C84B1F` với chữ `#FFFFFF`, hover CTA `#C2410C` |
| Viền trang trí | `--border` | `#E5E7EB` |
| Thành công | `--success` | `#15803D` cho chữ trên nền sáng, `#16A34A` cho điểm nhấn khi cặp màu đạt tương phản |
| Lỗi và thao tác phá hủy | `--destructive` | `#DC2626` |

Kiểm tra theo WCAG AA trên màu nền thực tế, kể cả nền tint và trạng thái hover. Chữ thường cần tương phản tối thiểu 4,5:1, chữ lớn cần 3:1. Đường biên cần thiết để nhận biết control, icon có chức năng và chỉ báo focus cần đủ tương phản với vùng kề. Cam `#EA580C` với chữ trắng chỉ đạt 3,56:1. Dùng nền `--action` với chữ trắng cho CTA chữ thường. Dùng `--ring` cho focus và đặt token viền control đủ tương phản khi cần nhận diện bằng viền.

### Typography

Dùng Inter có bộ ký tự tiếng Việt qua cấu hình font hiện có. Dùng `PageHeading` cho tiêu đề trang và `Section` hoặc `CardTitle` cho tiêu đề nhóm và thẻ. Khi cần thêm vai trò chữ dùng lại, khai báo bằng semantic utilities trong hệ token hoặc variant tại primitive tương ứng. Giữ cấp thẻ heading đúng thứ tự nội dung. [Cấu hình font](src/components/layout/site-fonts.ts) · [PageHeading](src/components/ui/page-heading.tsx)

| Vai trò | Cỡ chữ | Độ đậm |
| --- | --- | --- |
| Tiêu đề hero | 32–40px | 700 |
| Tiêu đề trang | 28–32px | 700 |
| Tiêu đề section | 22–24px | 600 |
| Tên gian hàng | 18px | 600 |
| Tên sản phẩm | 14–16px | 500 |
| Giá sản phẩm | 18–22px | 700 |
| Nội dung | 14–16px | 400 |
| Metadata | 12–13px | 400 |

### Spacing và responsive

- Dùng thang spacing `4`, `8`, `12`, `16`, `24`, `32`, `40`, `48`, `64px`. Lưới sản phẩm dùng gap 16px và có thể tăng lên 24px trên màn hình lớn. Dùng khoảng cách section 32px trên mobile và 48px khi có đủ không gian.
- Container storefront rộng tối đa 1440px. Dùng container chung để header, footer và nội dung cùng căn lề, và dùng lưới sản phẩm chung cho các nhóm cần đủ số cột theo viewport. [Container và lưới sản phẩm](src/components/layout/site-container.ts)
- Dùng radius 8–12px cho card. Nút mặc định cao 40px và `lg` cao 44px. Input và Select mặc định cao 40px. Giữ chữ trong ô nhập ở 16px trên điện thoại để tránh zoom khi focus.

| Viewport | Lưới sản phẩm |
| --- | --- |
| Mobile 320–767px | 2 cột |
| Tablet 768–1023px | 3 cột |
| Laptop 1024–1439px | 4 cột |
| Desktop từ 1440px | 4 cột, tăng lên 5 khi lưới đủ rộng |

## Component và mẫu giao diện

| Nhu cầu | Component dùng chung |
| --- | --- |
| Nút và bộ lọc | `Button`, `buttonVariants`, variant `filter` |
| Nhập liệu, tìm kiếm và soạn tin | `Input`, `Textarea`, `InputGroup` với variant `search` hoặc `composer` |
| Form và lựa chọn | `Field`, `Label`, `DatePicker`, `Checkbox`, `RadioGroup`, `Select` |
| Thẻ và nhóm nội dung | `Card`, các slot `CardHeader`, `CardContent`, `CardFooter`, hoặc `Section` |
| Bề mặt, hàng và chỉ số | `Surface` với variant `default`, `muted`, `inset`, `dashed`, `danger`. `Item` với variant `interactive` và prop `selected`. `StatCard` với prop `compact` khi cần. |
| Tiêu đề và thương hiệu | `PageHeading`, `Brand` |
| Trạng thái và phản hồi | `Badge` với variant `success`, `warning`, `info`, `destructive`. `Skeleton`, `Spinner`, `Empty`, `Alert`. |
| Menu và lớp nổi | `DropdownMenu`, `Tooltip`, `Dialog`, `DialogContent`, `Sheet`. Khung chat nổi dùng `DialogPopup`. |
| Tin nhắn và trích dẫn | `Message`, `MessageBubble`, `MessageQuote` |
| Danh sách, tab và phân trang | `Table`, `Tabs`, `ScrollArea`, `Pagination`. `PaginationLink` hỗ trợ Next.js `Link` và trạng thái vô hiệu hóa. |

`Surface` nhận `render` để dùng thẻ ngữ nghĩa như `form`, `article` hoặc `li` cùng handler. ESLint chặn native `button`, `select`, `textarea`, `input` và import trực tiếp Base UI bên ngoài `src/components/ui/`. Native `input` loại `file` là ngoại lệ để mở bộ chọn tệp và nên ẩn sau nút chung. Dùng `DatePicker` thay cho `Input` kiểu ngày giờ native. Dùng label truy cập được và placeholder mô tả nội dung cần nhập hoặc chọn. [Quy tắc ESLint](eslint.config.mjs)

**DatePicker.** Dùng `DatePicker` cho ngày và bật `withTime` khi cần giờ/phút. Component ghép `Calendar`, `Popover` và `Select`, hiển thị tiếng Việt và hỗ trợ thao tác Hôm nay, Xóa cùng bàn phím. `value`, `defaultValue` và giá trị form qua `name` dùng định dạng địa phương `YYYY-MM-DD` hoặc `YYYY-MM-DDTHH:mm`, với `""` cho trường trống. Với API cần timestamp UTC, dùng `parseLocalDateTime` để đọc giá trị địa phương rồi gọi `toISOString()` ở bước gửi. Dùng `formatLocalDateTime` để lấy lại các thành phần lịch địa phương. [DatePicker](src/components/ui/date-picker.tsx) · [Helper ngày giờ](src/lib/date-time.ts)

- **Header.** Ưu tiên logo, tìm kiếm, danh mục, giỏ hàng và tài khoản. Đặt wishlist và thông báo ở vị trí dễ tìm khi tính năng tương ứng đã có. Trên mobile giữ tìm kiếm dễ tiếp cận và dùng chung Button, Input, Dropdown Menu và Tooltip.
- **Trang chủ.** Sau header và tìm kiếm, lần lượt ưu tiên hero, danh mục, sản phẩm nổi bật, sản phẩm thịnh hành, gian hàng nổi bật, hàng mới và gợi ý có dữ liệu, rồi đến footer. Cho ảnh và các nhóm sản phẩm chính nhiều không gian hơn. Chỉ hiện các nhóm mà API có dữ liệu phù hợp.
- **Khám phá gian hàng.** Đặt tên, avatar và thông tin shop trước bộ sản phẩm. Giữ điều hướng shop, lọc danh mục và sắp xếp dễ tìm. Ghép thẻ gian hàng từ các component chung.
- **Product Card.** Ghép `Card`, `MediaImage`, `Badge`, thành phần chữ và CTA dùng chung. Ảnh vuông 1:1 nổi bật nhất, giá bán nổi bật thứ hai và tên sản phẩm tối đa hai dòng. Cho phép mở chi tiết từ ảnh hoặc tên và giữ một CTA mua hàng chính, tách vùng bấm CTA khỏi liên kết chi tiết. Hiện giá gốc, ưu đãi, tên shop, đánh giá, lượt bán và wishlist khi có dữ liệu hoặc chức năng tương ứng. Giữ chiều cao thẻ đồng nhất, có ảnh thay thế, skeleton và trạng thái hover hoặc focus. Dùng trạng thái trống và lỗi ở khu vực danh sách. [ProductCard](src/modules/public/components/product-card.tsx) · [MediaImage](src/components/media-image.tsx)

## Checklist trước khi bàn giao UI

- Rà primitive, token và các caller liên quan. Khi sửa primitive, kiểm tra những nơi chịu ảnh hưởng trong storefront, đăng nhập, hồ sơ, thông báo, người bán, quản trị và chat. Giữ luồng API, xác thực, phân quyền, giỏ hàng và checkout đang hoạt động. Lấy dữ liệu nghiệp vụ từ hợp đồng dữ liệu hiện có.
- Thử 320px và các mốc 768px, 1024px, 1440px. Kiểm tra tiếng Việt có dấu, nội dung dài, giá, lỗi form và dữ liệu thiếu. Giữ toàn trang trong viewport và giới hạn cuộn ngang vào vùng bảng, tab hoặc danh mục cần cuộn.
- Dùng bàn phím để kiểm tra thứ tự tab, focus nhìn thấy được, mở đóng lớp nổi và trở về điểm kích hoạt. Kiểm tra heading, label cho nút chỉ có icon, alt ảnh, vùng chạm và tương phản. Tôn trọng `prefers-reduced-motion` và truyền đạt trạng thái bằng nội dung hoặc biểu tượng có nhãn cùng với màu.
- Kiểm tra ảnh giữ tỷ lệ khi tải, khai báo `sizes` theo lưới và chỉ ưu tiên tải ảnh thực sự cần xuất hiện sớm. Thử trạng thái tải, trống, lỗi, vô hiệu hóa và các thao tác hiện có của luồng vừa sửa.
- Chạy các kiểm tra tĩnh và build khi áp dụng, rà toàn bộ diff và thử thủ công luồng đã sửa khi có dịch vụ local cần thiết. Build cần `NEXT_PUBLIC_API_URL` hợp lệ. [Quy tắc xác minh](AGENTS.md)

```sh
npm run typecheck
npm run lint
npm run build
```

### Email giao dịch

Khi thay đổi kiểu email hoặc token mà email đang dùng, đồng bộ từ `src/app/globals.css` và `src/components/ui/email-theme.css`. Chạy các lệnh sau tại repo `deal-hay-api` đặt cạnh frontend và commit CSS sinh ra cùng các thay đổi email liên quan. Dùng Blade mail components cho header, footer, khung nội dung, nút và panel. [Kiểu email dùng chung](src/components/ui/email-theme.css)

```sh
php scripts/sync-mail-theme.php
php scripts/sync-mail-theme.php --check
```
