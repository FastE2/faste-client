'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { useQuery } from '@tanstack/react-query';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Loader2,
  Package,
  Plus,
  Search,
  Settings2,
  TicketPercent,
  Trash2,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { widgetIconLabel } from '@/configs/template';
import { getDefaultWidgetViewConfig } from '@/configs/widget-template';
import { cn } from '@/lib/utils';
import {
  getCoupons,
  getCouponStatus,
  type TCoupon,
} from '@/services/coupon.service';
import { getAllProductsPublicByShop } from '@/services/product.service';
import { Widget, WidgetType } from '@/types/widget';

interface WidgetConfigDialogProps {
  widget: Widget | null;
  shopId?: number;
  onClose: () => void;
  onSave: (
    widgetId: string,
    viewConfig: Record<string, any>,
  ) => Promise<boolean> | boolean | void;
}

export function WidgetConfigDialog({
  widget,
  shopId,
  onClose,
  onSave,
}: WidgetConfigDialogProps) {
  const [draft, setDraft] = useState<Record<string, any>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [productSearch, setProductSearch] = useState('');
  const [couponSearch, setCouponSearch] = useState('');

  const isBannerType =
    widget?.type === WidgetType.BANNER_CAROUSEL ||
    widget?.type === WidgetType.BANNER_GRID4;

  const isProductType =
    widget?.type === WidgetType.PRODUCTS_ALL ||
    widget?.type === WidgetType.PRODUCTS_GRID ||
    widget?.type === WidgetType.PRODUCTS_RATING;

  const isDiscountType = widget?.type === WidgetType.DISCOUNT;

  const isCategoryType =
    widget?.type === WidgetType.CATEGORIES_CAROUSEL ||
    widget?.type === WidgetType.CATEGORIES_GRID;

  const isCollectionType =
    widget?.type === WidgetType.COLLECTIONS_VERTICAL ||
    widget?.type === WidgetType.COLLECTIONS_CAROUSEL;

  useEffect(() => {
    if (!widget) return;
    const defaults = getDefaultWidgetViewConfig(widget.type);
    const existing =
      widget.viewConfig && typeof widget.viewConfig === 'object'
        ? widget.viewConfig
        : {};
    setDraft({ ...defaults, ...existing });
    setProductSearch('');
    setCouponSearch('');
  }, [widget]);

  const { data: shopProductsRes, isLoading: loadingShopProducts } = useQuery({
    queryKey: ['widget-config', 'shop-products', shopId],
    queryFn: () => getAllProductsPublicByShop(shopId!),
    enabled: Boolean(widget && isProductType && shopId),
    staleTime: 60_000,
    retry: false,
  });

  const shopProducts = useMemo<any[]>(() => {
    const list = shopProductsRes?.data?.data ?? shopProductsRes?.data ?? [];
    return Array.isArray(list) ? list : [];
  }, [shopProductsRes]);

  const filteredShopProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    if (!q) return shopProducts;
    return shopProducts.filter((p) =>
      String(p?.name ?? '')
        .toLowerCase()
        .includes(q),
    );
  }, [productSearch, shopProducts]);

  const { data: couponsRes, isLoading: loadingCoupons } = useQuery({
    queryKey: ['widget-config', 'coupons'],
    queryFn: () => getCoupons({ page: 1, limit: 50 }),
    enabled: Boolean(widget && isDiscountType),
    staleTime: 60_000,
    retry: false,
  });

  const shopCoupons = useMemo<TCoupon[]>(
    () => couponsRes?.data ?? [],
    [couponsRes?.data],
  );

  const filteredCoupons = useMemo(() => {
    const q = couponSearch.trim().toLowerCase();
    if (!q) return shopCoupons;
    return shopCoupons.filter((c) => c.code.toLowerCase().includes(q));
  }, [couponSearch, shopCoupons]);

  if (!widget) return null;

  const meta = widgetIconLabel[widget.type];
  const widgetTitle = meta?.label || widget.label || widget.type;

  const updateField = (key: string, value: any) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const selectedProductIds: number[] = Array.isArray(draft.productIds)
    ? draft.productIds.map(Number).filter(Number.isFinite)
    : [];

  const toggleProductId = (id: number) => {
    const exists = selectedProductIds.includes(id);
    const next = exists
      ? selectedProductIds.filter((item) => item !== id)
      : [...selectedProductIds, id];
    updateField('productIds', next);
  };

  const selectedCouponIds: number[] = Array.isArray(draft.couponIds)
    ? draft.couponIds.map(Number).filter(Number.isFinite)
    : [];

  const toggleCouponId = (id: number) => {
    const exists = selectedCouponIds.includes(id);
    const next = exists
      ? selectedCouponIds.filter((item) => item !== id)
      : [...selectedCouponIds, id];
    updateField('couponIds', next);
  };

  const handleSubmit = async () => {
    if (isSaving) return;
    setIsSaving(true);
    try {
      const cleaned = { ...draft };
      if (Array.isArray(cleaned.images)) {
        cleaned.images = cleaned.images
          .map((s: string) => String(s || '').trim())
          .filter(Boolean);
      }
      const result = await onSave(widget.id, cleaned);
      if (result !== false) {
        onClose();
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={Boolean(widget)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden rounded-2xl border-border/70 p-0 sm:max-w-[600px]">
        {/* Header */}
        <DialogHeader className="border-b border-border/60 bg-muted/25 px-6 py-4 text-left">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400">
              <Settings2 className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle className="text-base font-bold text-foreground">
                Cấu hình: {widgetTitle}
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                Thay đổi sẽ được lưu trực tiếp lên máy chủ và cập nhật xem trước.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
          {/* 1. TITLE */}
          {widget.type === WidgetType.TITLE && (
            <>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Tiêu đề chính</Label>
                <Input
                  value={draft.title ?? ''}
                  onChange={(e) => updateField('title', e.target.value)}
                  placeholder="VD: Sản phẩm nổi bật của cửa hàng"
                  className="h-10 rounded-xl border-border/70"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Mô tả phụ</Label>
                <Textarea
                  value={draft.subtitle ?? ''}
                  onChange={(e) => updateField('subtitle', e.target.value)}
                  placeholder="Mô tả ngắn giới thiệu mục này"
                  rows={2}
                  className="resize-none rounded-xl border-border/70 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">
                    Nhãn nổi bật (Badge)
                  </Label>
                  <Input
                    value={draft.badgeText ?? ''}
                    onChange={(e) => updateField('badgeText', e.target.value)}
                    placeholder="VD: Nổi bật, Mới về..."
                    className="h-10 rounded-xl border-border/70"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Kích thước chữ</Label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['sm', 'md', 'lg'] as const).map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => updateField('size', sz)}
                        className={cn(
                          'h-10 cursor-pointer rounded-xl border text-xs font-semibold uppercase transition-colors',
                          draft.size === sz
                            ? 'border-rose-500 bg-rose-500/10 text-rose-600 dark:text-rose-400'
                            : 'border-border/70 bg-muted/30 text-muted-foreground hover:text-foreground',
                        )}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Căn lề</Label>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { value: 'left', label: 'Trái', IconComp: AlignLeft },
                      { value: 'center', label: 'Giữa', IconComp: AlignCenter },
                      { value: 'right', label: 'Phải', IconComp: AlignRight },
                    ] as const
                  ).map(({ value, label, IconComp }) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => updateField('align', value)}
                      className={cn(
                        'flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-xl border text-xs font-medium transition-colors',
                        draft.align === value
                          ? 'border-rose-500 bg-rose-500/10 text-rose-600 dark:text-rose-400'
                          : 'border-border/70 bg-muted/30 text-muted-foreground hover:text-foreground',
                      )}
                    >
                      <IconComp className="h-3.5 w-3.5" />
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">
                    Chữ nút liên kết
                  </Label>
                  <Input
                    value={draft.actionLabel ?? ''}
                    onChange={(e) => updateField('actionLabel', e.target.value)}
                    placeholder="VD: Xem tất cả"
                    className="h-10 rounded-xl border-border/70"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">
                    Đường dẫn liên kết
                  </Label>
                  <Input
                    value={draft.actionUrl ?? ''}
                    onChange={(e) => updateField('actionUrl', e.target.value)}
                    placeholder="VD: /product"
                    className="h-10 rounded-xl border-border/70"
                  />
                </div>
              </div>

              <ToggleRow
                title="Hiển thị thanh gạch chân nổi bật"
                description="Thêm đường nhấn màu đỏ dưới tiêu đề"
                checked={Boolean(draft.showDivider)}
                onChange={(v) => updateField('showDivider', v)}
              />
            </>
          )}

          {/* 2. BANNER_CAROUSEL / BANNER_GRID4 */}
          {isBannerType && (
            <>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-semibold">
                    Danh sách ảnh Banner (URL)
                  </Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-7 rounded-lg text-xs"
                    onClick={() =>
                      updateField('images', [...(draft.images ?? []), ''])
                    }
                  >
                    <Plus className="mr-1 h-3.5 w-3.5" />
                    Thêm ảnh
                  </Button>
                </div>
                <div className="space-y-2">
                  {(draft.images ?? ['']).map((img: string, idx: number) => (
                    <div key={idx} className="flex items-center gap-2">
                      <Input
                        value={img}
                        onChange={(e) => {
                          const next = [...(draft.images ?? [])];
                          next[idx] = e.target.value;
                          updateField('images', next);
                        }}
                        placeholder={`URL ảnh banner #${idx + 1}`}
                        className="h-9 rounded-xl border-border/70 text-xs"
                      />
                      {(draft.images?.length ?? 0) > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-9 w-9 shrink-0 rounded-lg text-muted-foreground hover:text-destructive"
                          onClick={() => {
                            const next = (draft.images ?? []).filter(
                              (_: string, i: number) => i !== idx,
                            );
                            updateField('images', next);
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">
                    Chiều cao banner (px)
                  </Label>
                  <Input
                    type="number"
                    min={140}
                    max={600}
                    value={draft.height ?? 360}
                    onChange={(e) =>
                      updateField('height', Number(e.target.value) || 360)
                    }
                    className="h-10 rounded-xl border-border/70 tabular-nums"
                  />
                </div>
                {widget.type === WidgetType.BANNER_CAROUSEL && (
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">
                      Tốc độ chuyển slide (ms)
                    </Label>
                    <Input
                      type="number"
                      min={1500}
                      step={500}
                      value={draft.autoplayDelay ?? 3500}
                      onChange={(e) =>
                        updateField(
                          'autoplayDelay',
                          Number(e.target.value) || 3500,
                        )
                      }
                      className="h-10 rounded-xl border-border/70 tabular-nums"
                    />
                  </div>
                )}
              </div>

              {widget.type === WidgetType.BANNER_CAROUSEL && (
                <ToggleRow
                  title="Tự động chuyển slide"
                  description="Tự chạy băng chuyền banner theo thời gian cài đặt"
                  checked={draft.autoplay !== false}
                  onChange={(v) => updateField('autoplay', v)}
                />
              )}
            </>
          )}

          {/* 3. PRODUCTS_ALL / PRODUCTS_GRID / PRODUCTS_RATING */}
          {isProductType && (
            <>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">
                  Tiêu đề khối sản phẩm
                </Label>
                <Input
                  value={draft.title ?? ''}
                  onChange={(e) => updateField('title', e.target.value)}
                  placeholder="VD: Sản phẩm nổi bật"
                  className="h-10 rounded-xl border-border/70"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">
                    Số sản phẩm hiển thị
                  </Label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[4, 6, 8, 12].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => updateField('limit', num)}
                        className={cn(
                          'h-9 cursor-pointer rounded-xl border text-xs font-semibold tabular-nums transition-colors',
                          Number(draft.limit) === num
                            ? 'border-rose-500 bg-rose-500/10 text-rose-600 dark:text-rose-400'
                            : 'border-border/70 bg-muted/30 text-muted-foreground hover:text-foreground',
                        )}
                      >
                        {num}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">
                    Số cột (Desktop)
                  </Label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[2, 3, 4, 6].map((cols) => (
                      <button
                        key={cols}
                        type="button"
                        onClick={() => updateField('columns', cols)}
                        className={cn(
                          'h-9 cursor-pointer rounded-xl border text-xs font-semibold tabular-nums transition-colors',
                          Number(draft.columns) === cols
                            ? 'border-rose-500 bg-rose-500/10 text-rose-600 dark:text-rose-400'
                            : 'border-border/70 bg-muted/30 text-muted-foreground hover:text-foreground',
                        )}
                      >
                        {cols}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Shop Product Picker */}
              <div className="space-y-2 rounded-xl border border-border/70 bg-muted/25 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Package className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                    <span className="text-xs font-semibold text-foreground">
                      Chọn sản phẩm của shop
                    </span>
                    <Badge
                      variant="secondary"
                      className="rounded-full text-[11px] tabular-nums"
                    >
                      {selectedProductIds.length > 0
                        ? `Đã chọn ${selectedProductIds.length}`
                        : 'Tự động lấy tất cả'}
                    </Badge>
                  </div>
                  {selectedProductIds.length > 0 && (
                    <button
                      type="button"
                      onClick={() => updateField('productIds', [])}
                      className="cursor-pointer text-xs font-medium text-rose-600 hover:underline dark:text-rose-400"
                    >
                      Bỏ chọn hết
                    </button>
                  )}
                </div>

                <div className="relative">
                  <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    placeholder="Tìm tên sản phẩm của shop..."
                    className="h-8 rounded-lg border-border/70 bg-background pl-8 text-xs"
                  />
                </div>

                <div className="max-h-52 space-y-1.5 overflow-y-auto pr-1">
                  {loadingShopProducts ? (
                    <div className="space-y-2 py-1">
                      {[1, 2, 3].map((i) => (
                        <Skeleton key={i} className="h-12 w-full rounded-lg" />
                      ))}
                    </div>
                  ) : filteredShopProducts.length === 0 ? (
                    <p className="py-6 text-center text-xs text-muted-foreground">
                      {shopId
                        ? 'Không tìm thấy sản phẩm nào của shop.'
                        : 'Chưa xác định được shop để tải sản phẩm.'}
                    </p>
                  ) : (
                    filteredShopProducts.map((product) => {
                      const pid = Number(product.id);
                      const checked = selectedProductIds.includes(pid);
                      const thumb = product.images?.[0] || '/placeholder.png';
                      const price = Number(product.basePrice ?? 0);
                      return (
                        <label
                          key={pid}
                          className={cn(
                            'flex cursor-pointer items-center gap-2.5 rounded-lg border px-2.5 py-2 transition-colors',
                            checked
                              ? 'border-rose-500/50 bg-rose-500/5'
                              : 'border-border/60 bg-card hover:bg-muted/50',
                          )}
                        >
                          <Checkbox
                            checked={checked}
                            onCheckedChange={() => toggleProductId(pid)}
                          />
                          <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-md border border-border/60 bg-muted">
                            <Image
                              src={thumb}
                              alt={product.name || 'Product'}
                              fill
                              sizes="36px"
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-medium text-foreground">
                              {product.name}
                            </p>
                            <p className="text-[11px] font-semibold text-rose-600 dark:text-rose-400 tabular-nums">
                              {price.toLocaleString('vi-VN')}₫
                            </p>
                          </div>
                        </label>
                      );
                    })
                  )}
                </div>
              </div>

              <ToggleRow
                title='Hiển thị nút "Xem tất cả"'
                description="Cho phép khách bấm xem toàn bộ sản phẩm của shop"
                checked={draft.showViewAll !== false}
                onChange={(v) => updateField('showViewAll', v)}
              />
            </>
          )}

          {/* 4. DISCOUNT */}
          {isDiscountType && (
            <>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">
                  Tiêu đề khối mã giảm giá
                </Label>
                <Input
                  value={draft.title ?? ''}
                  onChange={(e) => updateField('title', e.target.value)}
                  placeholder="VD: Mã giảm giá của cửa hàng"
                  className="h-10 rounded-xl border-border/70"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Mô tả phụ</Label>
                <Input
                  value={draft.subtitle ?? ''}
                  onChange={(e) => updateField('subtitle', e.target.value)}
                  placeholder="VD: Lưu mã để nhận ưu đãi khi thanh toán"
                  className="h-10 rounded-xl border-border/70"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">
                  Số mã hiển thị tối đa (khi tự động)
                </Label>
                <Input
                  type="number"
                  min={1}
                  max={10}
                  value={draft.maxItems ?? 4}
                  onChange={(e) =>
                    updateField('maxItems', Number(e.target.value) || 4)
                  }
                  className="h-10 rounded-xl border-border/70 tabular-nums"
                />
              </div>

              {/* Shop Coupon Picker */}
              <div className="space-y-2 rounded-xl border border-border/70 bg-muted/25 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <TicketPercent className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                    <span className="text-xs font-semibold text-foreground">
                      Chọn mã giảm giá hiển thị
                    </span>
                    <Badge
                      variant="secondary"
                      className="rounded-full text-[11px] tabular-nums"
                    >
                      {selectedCouponIds.length > 0
                        ? `Đã chọn ${selectedCouponIds.length}`
                        : 'Tự động lấy mã đang chạy'}
                    </Badge>
                  </div>
                  {selectedCouponIds.length > 0 && (
                    <button
                      type="button"
                      onClick={() => updateField('couponIds', [])}
                      className="cursor-pointer text-xs font-medium text-rose-600 hover:underline dark:text-rose-400"
                    >
                      Bỏ chọn hết
                    </button>
                  )}
                </div>

                <div className="relative">
                  <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={couponSearch}
                    onChange={(e) => setCouponSearch(e.target.value)}
                    placeholder="Tìm mã giảm giá..."
                    className="h-8 rounded-lg border-border/70 bg-background pl-8 text-xs"
                  />
                </div>

                <div className="max-h-52 space-y-1.5 overflow-y-auto pr-1">
                  {loadingCoupons ? (
                    <div className="space-y-2 py-1">
                      {[1, 2, 3].map((i) => (
                        <Skeleton key={i} className="h-12 w-full rounded-lg" />
                      ))}
                    </div>
                  ) : filteredCoupons.length === 0 ? (
                    <p className="py-6 text-center text-xs text-muted-foreground">
                      Chưa có mã giảm giá nào trong hệ thống.
                    </p>
                  ) : (
                    filteredCoupons.map((coupon) => {
                      const checked = selectedCouponIds.includes(coupon.id);
                      const status = getCouponStatus(coupon);
                      const isPct = coupon.discount?.valueType === 'PERCENTAGE';
                      const val = Number(coupon.discount?.value ?? 0);
                      const discountText = isPct
                        ? `Giảm ${val}%`
                        : `Giảm ${val.toLocaleString('vi-VN')}₫`;

                      return (
                        <label
                          key={coupon.id}
                          className={cn(
                            'flex cursor-pointer items-center justify-between gap-2.5 rounded-lg border px-3 py-2 transition-colors',
                            checked
                              ? 'border-rose-500/50 bg-rose-500/5'
                              : 'border-border/60 bg-card hover:bg-muted/50',
                          )}
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <Checkbox
                              checked={checked}
                              onCheckedChange={() => toggleCouponId(coupon.id)}
                            />
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <code className="font-mono text-xs font-bold text-rose-600 dark:text-rose-400">
                                  {coupon.code}
                                </code>
                                <span className="text-xs font-semibold text-foreground">
                                  {discountText}
                                </span>
                              </div>
                              <p className="text-[11px] text-muted-foreground tabular-nums">
                                Đơn tối thiểu{' '}
                                {coupon.minOrderValue.toLocaleString('vi-VN')}₫ •
                                Còn {coupon.totalQuantity} lượt
                              </p>
                            </div>
                          </div>

                          <Badge
                            variant="secondary"
                            className={cn(
                              'shrink-0 rounded-full text-[10px]',
                              status === 'active'
                                ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                                : 'bg-muted text-muted-foreground',
                            )}
                          >
                            {status === 'active'
                              ? 'Đang chạy'
                              : status === 'upcoming'
                                ? 'Sắp chạy'
                                : 'Hết hạn'}
                          </Badge>
                        </label>
                      );
                    })
                  )}
                </div>
              </div>

              <ToggleRow
                title='Hiển thị nút "Xem tất cả"'
                description="Hiển thị liên kết xem thêm mã giảm giá"
                checked={draft.showViewAll !== false}
                onChange={(v) => updateField('showViewAll', v)}
              />
            </>
          )}

          {/* 5. CATEGORIES_CAROUSEL / CATEGORIES_GRID */}
          {isCategoryType && (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Tiêu đề danh mục</Label>
                  <Input
                    value={draft.title ?? ''}
                    onChange={(e) => updateField('title', e.target.value)}
                    placeholder="VD: Danh mục nổi bật"
                    className="h-10 rounded-xl border-border/70"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Số cột hiển thị</Label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[3, 4, 5, 6].map((cols) => (
                      <button
                        key={cols}
                        type="button"
                        onClick={() => updateField('columns', cols)}
                        className={cn(
                          'h-10 cursor-pointer rounded-xl border text-xs font-semibold tabular-nums transition-colors',
                          Number(draft.columns) === cols
                            ? 'border-rose-500 bg-rose-500/10 text-rose-600 dark:text-rose-400'
                            : 'border-border/70 bg-muted/30 text-muted-foreground hover:text-foreground',
                        )}
                      >
                        {cols}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-semibold">Danh sách mục</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-7 rounded-lg text-xs"
                    onClick={() =>
                      updateField('items', [
                        ...(draft.items ?? []),
                        { name: 'Danh mục mới', icon: '🛍️' },
                      ])
                    }
                  >
                    <Plus className="mr-1 h-3.5 w-3.5" />
                    Thêm mục
                  </Button>
                </div>
                <div className="space-y-2">
                  {(draft.items ?? []).map(
                    (item: { name: string; icon: string }, idx: number) => (
                      <div key={idx} className="flex items-center gap-2">
                        <Input
                          value={item.icon ?? ''}
                          onChange={(e) => {
                            const next = [...(draft.items ?? [])];
                            next[idx] = { ...next[idx], icon: e.target.value };
                            updateField('items', next);
                          }}
                          placeholder="Icon"
                          className="h-9 w-16 shrink-0 rounded-xl border-border/70 text-center text-sm"
                        />
                        <Input
                          value={item.name ?? ''}
                          onChange={(e) => {
                            const next = [...(draft.items ?? [])];
                            next[idx] = { ...next[idx], name: e.target.value };
                            updateField('items', next);
                          }}
                          placeholder="Tên danh mục"
                          className="h-9 flex-1 rounded-xl border-border/70 text-xs"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-9 w-9 shrink-0 rounded-lg text-muted-foreground hover:text-destructive"
                          onClick={() =>
                            updateField(
                              'items',
                              (draft.items ?? []).filter(
                                (_: any, i: number) => i !== idx,
                              ),
                            )
                          }
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ),
                  )}
                </div>
              </div>
            </>
          )}

          {/* 6. FLASH_SALE */}
          {widget.type === WidgetType.FLASH_SALE && (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">
                    Tiêu đề Flash Sale
                  </Label>
                  <Input
                    value={draft.title ?? ''}
                    onChange={(e) => updateField('title', e.target.value)}
                    placeholder="VD: FLASH SALE"
                    className="h-10 rounded-xl border-border/70"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">
                    Nhãn đếm ngược mẫu
                  </Label>
                  <Input
                    value={draft.countdownLabel ?? ''}
                    onChange={(e) =>
                      updateField('countdownLabel', e.target.value)
                    }
                    placeholder="02:45:30"
                    className="h-10 rounded-xl border-border/70 font-mono"
                  />
                </div>
              </div>
              <ToggleRow
                title="Hiển thị đồng hồ đếm ngược"
                description="Hiển thị thời gian còn lại cạnh tiêu đề Flash Sale"
                checked={draft.showCountdown !== false}
                onChange={(v) => updateField('showCountdown', v)}
              />
              <ToggleRow
                title='Hiển thị nút "Xem tất cả"'
                description="Cho phép khách xem toàn bộ sản phẩm giá sốc"
                checked={draft.showViewAll !== false}
                onChange={(v) => updateField('showViewAll', v)}
              />
            </>
          )}

          {/* 7. COLLECTIONS_VERTICAL / COLLECTIONS_CAROUSEL */}
          {isCollectionType && (
            <>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">
                  Tiêu đề khối bộ sưu tập
                </Label>
                <Input
                  value={draft.title ?? ''}
                  onChange={(e) => updateField('title', e.target.value)}
                  placeholder="VD: Bộ sưu tập nổi bật"
                  className="h-10 rounded-xl border-border/70"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-semibold">
                    Danh sách bộ sưu tập
                  </Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-7 rounded-lg text-xs"
                    onClick={() =>
                      updateField('items', [
                        ...(draft.items ?? []),
                        { name: 'Bộ sưu tập mới', count: 10 },
                      ])
                    }
                  >
                    <Plus className="mr-1 h-3.5 w-3.5" />
                    Thêm mục
                  </Button>
                </div>
                <div className="space-y-2">
                  {(draft.items ?? []).map(
                    (item: { name: string; count: number }, idx: number) => (
                      <div key={idx} className="flex items-center gap-2">
                        <Input
                          value={item.name ?? ''}
                          onChange={(e) => {
                            const next = [...(draft.items ?? [])];
                            next[idx] = { ...next[idx], name: e.target.value };
                            updateField('items', next);
                          }}
                          placeholder="Tên bộ sưu tập"
                          className="h-9 flex-1 rounded-xl border-border/70 text-xs"
                        />
                        <Input
                          type="number"
                          min={0}
                          value={item.count ?? 0}
                          onChange={(e) => {
                            const next = [...(draft.items ?? [])];
                            next[idx] = {
                              ...next[idx],
                              count: Number(e.target.value) || 0,
                            };
                            updateField('items', next);
                          }}
                          placeholder="Số SP"
                          className="h-9 w-24 shrink-0 rounded-xl border-border/70 text-xs tabular-nums"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-9 w-9 shrink-0 rounded-lg text-muted-foreground hover:text-destructive"
                          onClick={() =>
                            updateField(
                              'items',
                              (draft.items ?? []).filter(
                                (_: any, i: number) => i !== idx,
                              ),
                            )
                          }
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ),
                  )}
                </div>
              </div>

              <ToggleRow
                title='Hiển thị nút "Xem tất cả"'
                description="Cho phép khách xem tất cả bộ sưu tập"
                checked={draft.showViewAll !== false}
                onChange={(v) => updateField('showViewAll', v)}
              />
            </>
          )}

          {/* 8. STORIES_CAROUSEL */}
          {widget.type === WidgetType.STORIES_CAROUSEL && (
            <>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Tiêu đề bảng tin</Label>
                <Input
                  value={draft.title ?? ''}
                  onChange={(e) => updateField('title', e.target.value)}
                  placeholder="VD: Bảng tin cửa hàng"
                  className="h-10 rounded-xl border-border/70"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-semibold">Danh sách tin</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-7 rounded-lg text-xs"
                    onClick={() =>
                      updateField('items', [
                        ...(draft.items ?? []),
                        { title: 'Tin mới' },
                      ])
                    }
                  >
                    <Plus className="mr-1 h-3.5 w-3.5" />
                    Thêm tin
                  </Button>
                </div>
                <div className="space-y-2">
                  {(draft.items ?? []).map(
                    (item: { title: string }, idx: number) => (
                      <div key={idx} className="flex items-center gap-2">
                        <Input
                          value={item.title ?? ''}
                          onChange={(e) => {
                            const next = [...(draft.items ?? [])];
                            next[idx] = { ...next[idx], title: e.target.value };
                            updateField('items', next);
                          }}
                          placeholder={`Tiêu đề tin #${idx + 1}`}
                          className="h-9 flex-1 rounded-xl border-border/70 text-xs"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-9 w-9 shrink-0 rounded-lg text-muted-foreground hover:text-destructive"
                          onClick={() =>
                            updateField(
                              'items',
                              (draft.items ?? []).filter(
                                (_: any, i: number) => i !== idx,
                              ),
                            )
                          }
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ),
                  )}
                </div>
              </div>

              <ToggleRow
                title='Hiển thị nút "Thêm tin"'
                description="Hiện vòng tròn dấu + ở đầu danh sách bảng tin"
                checked={Boolean(draft.showAddButton)}
                onChange={(v) => updateField('showAddButton', v)}
              />
            </>
          )}
        </div>

        {/* Footer */}
        <DialogFooter className="gap-2 border-t border-border/60 bg-muted/20 px-6 py-3.5">
          <Button
            type="button"
            variant="outline"
            disabled={isSaving}
            onClick={onClose}
            className="h-9 rounded-xl border-border/70"
          >
            Hủy
          </Button>
          <Button
            type="button"
            disabled={isSaving}
            onClick={() => void handleSubmit()}
            className="h-9 rounded-xl bg-rose-600 px-5 font-semibold text-white hover:bg-rose-700"
          >
            {isSaving ? (
              <>
                <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                Đang lưu...
              </>
            ) : (
              'Cập nhật widget'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ToggleRow({
  title,
  description,
  checked,
  onChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-border/70 bg-muted/30 px-3.5 py-2.5">
      <div>
        <p className="text-xs font-semibold text-foreground">{title}</p>
        <p className="text-[11px] text-muted-foreground">{description}</p>
      </div>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );
}
