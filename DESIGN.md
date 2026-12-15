# FastE Design System & Theme Guide

Tài liệu quy chuẩn giao diện và theme thống nhất cho toàn bộ **FastE Client** (Storefront, User Account, Cart/Checkout, Seller Center & Admin).

---

## 1. Triết lý thiết kế (Design Principles)

- **Commerce-first & Sạch sẽ:** Nền trung tính nhẹ (`bg-muted/25` + thẻ `bg-card`), tạo điểm nhấn bằng màu thương hiệu **Rose (`#e11d48` / `rose-600`)** cho hành động chính (CTA), giá bán và trạng thái đang chọn.
- **Light / Dark Mode đồng bộ 100%:** Luôn sử dụng semantic token của Tailwind/shadcn (`bg-card`, `bg-muted/30`, `border-border/70`, `text-foreground`, `text-muted-foreground`). **Tuyệt đối không hardcode** `bg-white`, `bg-gray-50`, `bg-slate-50`, `border-gray-100`.
- **Rõ ràng số liệu (`tabular-nums`):** Mọi giá tiền, số lượng, đánh giá, số điện thoại và phân trang phải dùng `tabular-nums` để căn thẳng hàng.
- **Mobile-first & Không tràn ngang:** Các bảng/dòng sản phẩm chuyển đổi mượt giữa mobile stack và desktop grid; modal/sheet luôn cuộn được trong `max-h-[90vh]`.

---

## 2. Bảng màu & CSS Tokens

Định nghĩa tại [src/app/globals.css](src/app/globals.css) (Tailwind CSS v4 + OKLCH).

### 2.1 Semantic Surface & Text Tokens

| Token | Light Mode (`:root`) | Dark Mode (`.dark`) | Mục đích sử dụng |
| --- | --- | --- | --- |
| `--background` | `oklch(1 0 0)` | `oklch(0.129 0.01 264.695)` | Nền gốc trang |
| `--foreground` | `oklch(0.145 0 0)` | `oklch(0.984 0.003 247.858)` | Chữ chính |
| `--card` | `oklch(1 0 0)` | `oklch(0.165 0.015 264.695)` | Nền thẻ, modal, sidebar |
| `--muted` | `oklch(0.97 0 0)` | `oklch(0.24 0.02 264.695)` | Nền phụ (`bg-muted/25`, `bg-muted/30`) |
| `--muted-foreground` | `oklch(0.556 0 0)` | `oklch(0.708 0.015 264.695)` | Chữ phụ, mô tả, nhãn |
| `--border` | `oklch(0.922 0 0)` | `oklch(0.24 0.02 264.695)` | Viền nhẹ (`border-border/70`, `border-border/60`) |
| `--destructive` | `oklch(0.577 0.245 27.325)` | `oklch(0.6 0.18 20)` | Xóa, cảnh báo nguy hiểm |

### 2.2 Brand Accent & Status Palette

| Vai trò | Tailwind Classes | Ghi chú |
| --- | --- | --- |
| **Brand Primary (CTA)** | `bg-rose-600 hover:bg-rose-700 text-white` | Nút chính: Thanh toán, Lưu, Theo dõi, Thêm mới |
| **Brand Soft Surface** | `bg-rose-500/10 text-rose-600 dark:text-rose-400` | Icon badge header, chip active, badge mặc định |
| **Brand Highlight Border** | `border-rose-500/50 bg-rose-500/[0.03]` | Địa chỉ mặc định, item được chọn, tab active |
| **Success / Active / Free** | `bg-emerald-500/10 text-emerald-700 dark:text-emerald-400` | Đã kết nối, Free Ship Extra, Đang hoạt động, Giảm giá |
| **Info / Delivery / Verified** | `bg-sky-500/10 text-sky-700 dark:text-sky-400` | Địa chỉ giao hàng, Sắp diễn ra, tick xác minh `text-sky-400` |
| **Warning / Rating / Low Stock** | `bg-amber-500/10 text-amber-800 dark:text-amber-300` | Cảnh báo cấu hình, sắp hết hàng, sao đánh giá `fill-amber-400 text-amber-400` |
| **Storefront Dark Hero** | `from-zinc-950/90 via-zinc-950/75 to-zinc-950/60` hoặc `#18181b → #27272a` | Hero trang Shop (`/shop/[slug]`) & Template Preview |

---

## 3. Typography

- **Font chính:** `Geist` (`--font-geist-sans`), kích hoạt `font-sans antialiased` trên `<body>`.
- **Font mã / địa chỉ ví / coupon:** `font-mono` (kèm `tracking-wide`).

| Cấp độ | Classes khuyến nghị |
| --- | --- |
| Page Title (`h1`) | `text-xl sm:text-2xl font-bold tracking-tight text-foreground` |
| Section Title (`h2`) | `text-base sm:text-lg font-bold text-foreground` |
| Card / Item Title (`h3`) | `text-sm font-semibold text-foreground` |
| Section Eyebrow | `text-xs font-bold uppercase tracking-wider text-muted-foreground` |
| Body / Helper | `text-xs sm:text-sm text-muted-foreground` |
| Price / Total | `text-xl sm:text-2xl font-bold text-rose-600 dark:text-rose-400 tabular-nums` |

---

## 4. Bo góc (Border Radius) & Đổ bóng (Elevation)

- **Base radius token:** `--radius: 0.625rem` (`10px`).
- **Thẻ section lớn / Modal / Card chính:** `rounded-2xl border border-border/70 bg-card shadow-xs`
- **Nút bấm, Input, Select, Item nội bộ, Icon badge:** `rounded-xl` (chiều cao chuẩn `h-10` hoặc `h-11` cho CTA lớn, `h-9` cho toolbar)
- **Nút hành động nhỏ / Icon button:** `rounded-lg` (`h-8`)
- **Badge, Pill filter, Search bar:** `rounded-full`

---

## 5. Bố cục chuẩn (Layout Patterns)

- **Page Wrapper:** `min-h-[calc(100vh-140px)] bg-muted/25`
- **Container:** `mx-auto max-w-7xl px-4 py-6 pb-16 sm:px-6` (trang tài khoản user dùng `max-w-4xl` hoặc `max-w-5xl`)
- **2 cột có Sticky Sidebar:**
  - **Cart:** `grid-cols-1 lg:grid-cols-12 gap-6 items-start` (`lg:col-span-8` danh sách / `lg:col-span-4` `sticky top-24` SummaryCard)
  - **Search / Filter:** `flex-col lg:flex-row gap-6` (Sidebar `w-[272px] sticky top-24 hidden lg:block` + Mobile `<Sheet />` + `flex-1` product grid `grid-cols-2 sm:grid-cols-3 xl:grid-cols-4`)

---

## 6. Quy chuẩn Component

### 6.1 Page Header chuẩn
- Trái: Icon badge (`h-11 w-11 rounded-2xl bg-rose-500/10 text-rose-600 dark:text-rose-400`) + Tiêu đề + Badge đếm số lượng + mô tả ngắn 1 dòng.
- Phải: Nút hành động phụ (`variant="outline" rounded-xl`) hoặc CTA chính (`bg-rose-600 rounded-xl`).

### 6.2 Modal / Dialog chuẩn
- Khung: `flex max-h-[90vh] flex-col gap-0 overflow-hidden rounded-2xl border-border/70 p-0 sm:max-w-[640px]`
- Chia 3 vùng rõ ràng:
  1. **Header cố định:** `border-b border-border/60 bg-muted/25 px-6 py-4` (có icon badge + tiêu đề + mô tả)
  2. **Body cuộn độc lập:** `flex-1 space-y-5 overflow-y-auto px-6 py-5`
  3. **Footer cố định:** `border-t border-border/60 bg-muted/20 px-6 py-3.5` (nút Hủy + nút Lưu có spinner `Loader2` khi `isSubmitting`)

### 6.3 Empty State & Skeleton
- **Empty State:** `rounded-2xl border border-dashed border-border/80 bg-card px-6 py-16 text-center` + icon trong ô `h-16 w-16 rounded-2xl bg-rose-500/10` + tiêu đề + mô tả ngắn + nút CTA `bg-rose-600`.
- **Skeleton:** Luôn dùng `<Skeleton />` khớp đúng lưới cột, chiều cao và `rounded-2xl` / `rounded-xl` của giao diện thật để tránh nhảy layout (CLS).

### 6.4 Reown AppKit (Web3 Modal)
- Cấu hình tại [src/providers/Web3Provider.tsx](src/providers/Web3Provider.tsx):
  - `--w3m-accent: #e11d48` (khớp `rose-600`)
  - `--w3m-border-radius-master: 2px`
  - Tự động đồng bộ `themeMode` (`light` / `dark`) theo `next-themes`.

---

## 7. Checklist trước khi ship UI mới

- [ ] Hoạt động tốt ở cả **Light Mode** và **Dark Mode** (không còn `bg-white`, `bg-gray-50`, `bg-slate-50`, `text-gray-700`).
- [ ] Responsive mượt từ `375px` (mobile) đến `1440px+` (desktop), không bị tràn ngang.
- [ ] Mọi con số tiền/số lượng đều có `tabular-nums`.
- [ ] Có đầy đủ 4 trạng thái: **Loading (Skeleton)**, **Empty**, **Error**, **Success / Toast feedback**.
- [ ] Đồng nhất CTA `rose-600`, bo góc `rounded-2xl` / `rounded-xl` và viền `border-border/70`.
