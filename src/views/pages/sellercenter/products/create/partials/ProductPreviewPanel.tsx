'use client';

import { memo, useMemo, useState } from 'react';
import Image from 'next/image';
import { Icon } from '@iconify/react';
import {
  Smartphone,
  Laptop,
  Maximize2,
  X,
  Truck,
  ShieldCheck,
  Store,
  Tag,
  Award,
  ShoppingCart,
  Package,
  ImageOff,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { formatCurrency } from '@/helpers/currency';
import { TSKUs, VariantsType } from '@/types/product';
import { ProductExtraMeta } from '../content-score';

export interface ProductPreviewData {
  name: string;
  slugId: string;
  brandName: string;
  categoryNames: string[];
  images: string[];
  basePrice: number;
  variants: VariantsType;
  skus: TSKUs[];
  description: string;
  extra: ProductExtraMeta;
}

interface ProductPreviewPanelProps {
  data: ProductPreviewData;
}

function getPriceDisplay(
  basePrice: number,
  skus: TSKUs[],
  selectedSku: TSKUs | null,
): string {
  if (selectedSku && Number(selectedSku.price) > 0) {
    return formatCurrency(Number(selectedSku.price));
  }
  const validSkuPrices = skus
    .map((s) => Number(s.price))
    .filter((p) => !Number.isNaN(p) && p > 0);
  if (validSkuPrices.length > 0) {
    const min = Math.min(...validSkuPrices);
    const max = Math.max(...validSkuPrices);
    if (min === max) return formatCurrency(min);
    return `${formatCurrency(min)} - ${formatCurrency(max)}`;
  }
  return basePrice > 0 ? formatCurrency(basePrice) : 'Chưa nhập giá';
}

function getStockDisplay(
  extraStock: number,
  skus: TSKUs[],
  selectedSku: TSKUs | null,
): number {
  if (selectedSku) return Number(selectedSku.quantity || 0);
  if (skus.length > 0) {
    return skus.reduce((sum, s) => sum + Number(s.quantity || 0), 0);
  }
  return Number(extraStock || 0);
}

const ProductPreviewContent = memo(function ProductPreviewContent({
  data,
  mode,
}: {
  data: ProductPreviewData;
  mode: 'mobile' | 'laptop';
}) {
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [selectedOptions, setSelectedOptions] = useState<
    Record<string, string>
  >({});
  const [sheetOpen, setSheetOpen] = useState(false);

  const safeImages = data.images.filter(Boolean);
  const activeImage = safeImages[activeImgIdx] || safeImages[0] || '';

  const activeVariants = useMemo(
    () =>
      (data.variants || []).filter(
        (v) => v.value?.trim() && v.options.some((o) => o.trim()),
      ),
    [data.variants],
  );

  const selectedSku = useMemo(() => {
    if (!data.skus?.length || activeVariants.length === 0) return null;
    const allChosen = activeVariants.every((v) => selectedOptions[v.value]);
    if (!allChosen) return null;
    return (
      data.skus.find((sku) =>
        activeVariants.every(
          (v) => sku.attributes?.[v.value] === selectedOptions[v.value],
        ),
      ) || null
    );
  }, [data.skus, activeVariants, selectedOptions]);

  const priceText = getPriceDisplay(data.basePrice, data.skus, selectedSku);
  const totalStock = getStockDisplay(data.extra.stock, data.skus, selectedSku);

  const filledCharacteristics = useMemo(
    () =>
      Object.entries(data.extra.characteristics || {})
        .filter(([, val]) => val && val.trim() !== '')
        .map(([idx, val]) => ({
          label: `Đặc tính ${Number(idx) + 1}`,
          value: val.trim(),
        })),
    [data.extra.characteristics],
  );

  const hasShippingInfo =
    Number(data.extra.weight) > 0 ||
    (Number(data.extra.width) > 0 &&
      Number(data.extra.length) > 0 &&
      Number(data.extra.height) > 0) ||
    Boolean(data.extra.shippingUnit);

  const hasDescription =
    data.description &&
    data.description.replace(/<[^>]+>/g, '').trim().length > 0;

  if (mode === 'mobile') {
    return (
      <div className="relative h-[560px] w-[285px] mx-auto overflow-hidden rounded-[2.5rem] border-[10px] border-gray-900 bg-white shadow-xl flex flex-col">
        {/* Status bar */}
        <div className="z-20 flex h-6 shrink-0 items-center justify-between bg-gray-900 px-5 text-white text-[11px]">
          <span className="font-medium">9:41</span>
          <div className="flex items-center gap-1">
            <Icon icon="mdi:signal" />
            <Icon icon="material-symbols:5g" />
            <Icon icon="gg:battery" />
          </div>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto bg-gray-50 space-y-2 pb-12">
          {/* Image */}
          <div className="bg-white">
            <div className="relative aspect-square w-full bg-gray-100 flex items-center justify-center overflow-hidden">
              {activeImage ? (
                <Image
                  src={activeImage}
                  fill
                  alt={data.name || 'Preview'}
                  className="object-cover"
                  unoptimized
                />
              ) : (
                <div className="flex flex-col items-center gap-1 text-gray-400">
                  <ImageOff className="h-8 w-8" />
                  <span className="text-[11px]">Chưa có ảnh sản phẩm</span>
                </div>
              )}
              {safeImages.length > 0 && (
                <span className="absolute bottom-2 right-2 rounded-full bg-black/60 px-2 py-0.5 text-[10px] text-white">
                  {Math.min(activeImgIdx + 1, safeImages.length)}/
                  {safeImages.length}
                </span>
              )}
            </div>

            {/* Thumbnails */}
            {safeImages.length > 1 && (
              <div className="flex gap-1.5 overflow-x-auto px-2.5 pt-2">
                {safeImages.map((img, i) => (
                  <button
                    key={`${img}-${i}`}
                    type="button"
                    onClick={() => setActiveImgIdx(i)}
                    className={`relative h-10 w-10 shrink-0 rounded border overflow-hidden cursor-pointer ${
                      i === activeImgIdx
                        ? 'ring-2 ring-primary border-primary'
                        : 'opacity-70'
                    }`}
                  >
                    <Image
                      src={img}
                      fill
                      alt={`thumb-${i}`}
                      className="object-cover"
                      unoptimized
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Price & Name */}
            <div className="p-2.5 space-y-1.5">
              <div className="text-base font-bold text-rose-600">
                {priceText}
              </div>
              <h3 className="text-xs font-semibold text-gray-900 leading-snug line-clamp-2">
                {data.name?.trim() || 'Tên sản phẩm sẽ hiển thị tại đây...'}
              </h3>
              <div className="flex flex-wrap items-center gap-1 pt-0.5">
                {data.brandName && (
                  <Badge
                    variant="secondary"
                    className="text-[10px] px-1.5 py-0 font-normal"
                  >
                    {data.brandName}
                  </Badge>
                )}
                {data.categoryNames.slice(0, 2).map((cat) => (
                  <Badge
                    key={cat}
                    variant="outline"
                    className="text-[10px] px-1.5 py-0 font-normal"
                  >
                    {cat}
                  </Badge>
                ))}
              </div>
              <div className="text-[11px] text-gray-500 flex items-center justify-between pt-1">
                <span>Kho: {totalStock}</span>
                <span>
                  {data.skus.length > 0
                    ? `${data.skus.length} phân loại`
                    : 'Không có biến thể'}
                </span>
              </div>
            </div>
          </div>

          {/* Variants */}
          {activeVariants.length > 0 && (
            <div className="bg-white p-2.5 space-y-2">
              <div className="text-[11px] font-semibold text-gray-700">
                Phân loại hàng
              </div>
              {activeVariants.map((variant) => (
                <div key={variant.value} className="space-y-1">
                  <div className="text-[10px] text-gray-500">
                    {variant.value}
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {variant.options
                      .filter((o) => o.trim())
                      .map((opt) => {
                        const active = selectedOptions[variant.value] === opt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() =>
                              setSelectedOptions((prev) => ({
                                ...prev,
                                [variant.value]: active ? '' : opt,
                              }))
                            }
                            className={`rounded border px-2 py-0.5 text-[10px] cursor-pointer transition-colors ${
                              active
                                ? 'border-primary bg-primary/10 text-primary font-medium'
                                : 'border-gray-200 text-gray-700'
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Shipping */}
          {hasShippingInfo && (
            <div className="bg-white p-2.5 space-y-1 text-[11px]">
              <div className="font-semibold text-gray-700 flex items-center gap-1">
                <Truck className="h-3.5 w-3.5 text-emerald-600" />
                Vận chuyển
              </div>
              <div className="text-gray-600 space-y-0.5">
                {data.extra.shippingUnit && (
                  <p>Đơn vị: {data.extra.shippingUnit}</p>
                )}
                {Number(data.extra.weight) > 0 && (
                  <p>Cân nặng: {data.extra.weight} gr</p>
                )}
                {Number(data.extra.width) > 0 &&
                  Number(data.extra.length) > 0 &&
                  Number(data.extra.height) > 0 && (
                    <p>
                      Kích thước: {data.extra.length} × {data.extra.width} ×{' '}
                      {data.extra.height} cm
                    </p>
                  )}
              </div>
            </div>
          )}

          {/* Shop */}
          <div className="bg-white flex justify-between items-center p-2.5">
            <div className="flex gap-2 items-center min-w-0">
              <div className="w-8 h-8 rounded-full overflow-hidden shrink-0 border">
                <Image
                  src="/nftt-1.png"
                  width={32}
                  height={32}
                  alt="shop"
                  className="object-cover w-full h-full"
                />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium truncate">Cửa hàng của bạn</p>
                <p className="text-[10px] text-emerald-600">Đang hoạt động</p>
              </div>
            </div>
            <Badge
              variant="outline"
              className="text-[10px] text-rose-600 border-rose-200 shrink-0"
            >
              Xem shop
            </Badge>
          </div>

          {/* Characteristics */}
          <div className="bg-white p-2.5 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold">Thông tin chi tiết</span>
              <button
                type="button"
                onClick={() => setSheetOpen(true)}
                className="text-[11px] text-primary hover:underline cursor-pointer"
              >
                Xem thêm
              </button>
            </div>
            {filledCharacteristics.length > 0 ? (
              <div className="space-y-1">
                {filledCharacteristics.slice(0, 3).map((item) => (
                  <div
                    key={item.label}
                    className="flex justify-between text-[11px] border-b border-gray-100 pb-1 last:border-0"
                  >
                    <span className="text-gray-500">{item.label}</span>
                    <span className="font-medium text-gray-800 truncate max-w-[140px]">
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[11px] text-gray-400">
                Chưa điền đặc tính sản phẩm
              </p>
            )}
          </div>

          {/* Description */}
          <div className="bg-white p-2.5 space-y-1.5">
            <div className="text-xs font-semibold">Mô tả sản phẩm</div>
            {hasDescription ? (
              <div
                className="prose prose-xs max-w-none text-[11px] text-gray-700 break-words [&_img]:max-w-full [&_img]:rounded"
                dangerouslySetInnerHTML={{ __html: data.description }}
              />
            ) : (
              <p className="text-[11px] text-gray-400">
                Nội dung mô tả sản phẩm sẽ hiển thị tại đây...
              </p>
            )}
          </div>
        </div>

        {/* Bottom Sticky CTA */}
        <div className="absolute bottom-0 inset-x-0 z-20 flex h-10 border-t bg-white">
          <div className="flex-1 flex items-center justify-center bg-amber-50 text-amber-700 text-[11px] font-medium">
            Thêm vào giỏ
          </div>
          <div className="flex-1 flex items-center justify-center bg-rose-600 text-white text-[11px] font-semibold">
            Mua ngay
          </div>
        </div>

        {/* Detail sheet overlay */}
        {sheetOpen && (
          <div className="absolute inset-0 z-30 flex flex-col justify-end">
            <div
              className="absolute inset-0 bg-black/40"
              onClick={() => setSheetOpen(false)}
            />
            <div className="relative bg-white rounded-t-xl max-h-[65%] flex flex-col overflow-hidden">
              <div className="flex items-center justify-between p-3 border-b">
                <span className="text-xs font-semibold">
                  Thông số &amp; Đặc tính
                </span>
                <button
                  type="button"
                  onClick={() => setSheetOpen(false)}
                  className="cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="p-3 overflow-y-auto space-y-2 text-xs">
                {data.brandName && (
                  <div className="flex justify-between">
                    <span className="text-gray-500">Thương hiệu</span>
                    <span className="font-medium">{data.brandName}</span>
                  </div>
                )}
                {data.categoryNames.length > 0 && (
                  <div className="flex justify-between gap-2">
                    <span className="text-gray-500 shrink-0">Danh mục</span>
                    <span className="font-medium text-right">
                      {data.categoryNames.join(' > ')}
                    </span>
                  </div>
                )}
                {filledCharacteristics.map((item) => (
                  <div key={item.label} className="flex justify-between gap-2">
                    <span className="text-gray-500">{item.label}</span>
                    <span className="font-medium text-right">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // === LAPTOP VIEW ===
  return (
    <div className="w-full rounded-xl border bg-background shadow-sm overflow-hidden">
      {/* Browser chrome */}
      <div className="flex items-center gap-3 border-b bg-muted/60 px-4 py-2.5">
        <div className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-rose-400" />
          <span className="h-3 w-3 rounded-full bg-amber-400" />
          <span className="h-3 w-3 rounded-full bg-emerald-400" />
        </div>
        <div className="flex-1 rounded-md border bg-background px-3 py-1 text-xs text-muted-foreground font-mono truncate">
          https://faste.vn/product/{data.slugId || 'ten-san-pham'}
        </div>
      </div>

      {/* Page Body */}
      <div className="p-5 md:p-6 space-y-6 bg-muted/20">
        {/* Breadcrumb */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          <span>Trang chủ</span>
          {data.categoryNames.length > 0 ? (
            data.categoryNames.map((cat) => (
              <span key={cat} className="inline-flex items-center gap-1.5">
                <span>/</span>
                <span className="text-foreground">{cat}</span>
              </span>
            ))
          ) : (
            <>
              <span>/</span>
              <span>Chưa chọn danh mục</span>
            </>
          )}
        </div>

        {/* Hero 2-column layout */}
        <div className="grid gap-6 md:grid-cols-12 rounded-xl border bg-card p-5">
          {/* Left: Gallery */}
          <div className="md:col-span-5 space-y-3">
            <div className="relative aspect-square w-full rounded-lg border bg-muted/40 overflow-hidden flex items-center justify-center">
              {activeImage ? (
                <Image
                  src={activeImage}
                  fill
                  alt={data.name || 'Preview'}
                  className="object-contain"
                  unoptimized
                />
              ) : (
                <div className="flex flex-col items-center gap-2 text-muted-foreground">
                  <ImageOff className="h-10 w-10" />
                  <span className="text-xs">Chưa có hình ảnh sản phẩm</span>
                </div>
              )}
            </div>

            {safeImages.length > 1 && (
              <div className="grid grid-cols-5 gap-2">
                {safeImages.map((img, i) => (
                  <button
                    key={`${img}-${i}`}
                    type="button"
                    onClick={() => setActiveImgIdx(i)}
                    className={`relative aspect-square rounded-md border overflow-hidden cursor-pointer ${
                      i === activeImgIdx
                        ? 'ring-2 ring-primary border-primary'
                        : 'opacity-70 hover:opacity-100'
                    }`}
                  >
                    <Image
                      src={img}
                      fill
                      alt={`laptop-thumb-${i}`}
                      className="object-cover"
                      unoptimized
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Buy Box */}
          <div className="md:col-span-7 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                {data.brandName && (
                  <Badge variant="secondary" className="gap-1">
                    <Award className="h-3 w-3" />
                    {data.brandName}
                  </Badge>
                )}
                <Badge variant="outline" className="gap-1 text-emerald-600 border-emerald-200">
                  <ShieldCheck className="h-3 w-3" />
                  Chính hãng
                </Badge>
              </div>

              <h2 className="text-xl font-bold leading-snug">
                {data.name?.trim() || 'Tên sản phẩm sẽ hiển thị tại đây...'}
              </h2>

              {/* Price block */}
              <div className="rounded-lg bg-muted/50 px-4 py-3 flex items-baseline justify-between gap-4">
                <span className="text-2xl font-bold text-rose-600">
                  {priceText}
                </span>
                {selectedSku?.skuCode && (
                  <span className="text-xs font-mono text-muted-foreground">
                    SKU: {selectedSku.skuCode}
                  </span>
                )}
              </div>

              {/* Variants */}
              {activeVariants.length > 0 && (
                <div className="space-y-3 pt-1">
                  {activeVariants.map((variant) => (
                    <div
                      key={variant.value}
                      className="grid grid-cols-12 items-start gap-2 text-sm"
                    >
                      <span className="col-span-3 text-xs text-muted-foreground pt-1.5">
                        {variant.value}
                      </span>
                      <div className="col-span-9 flex flex-wrap gap-2">
                        {variant.options
                          .filter((o) => o.trim())
                          .map((opt) => {
                            const active =
                              selectedOptions[variant.value] === opt;
                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={() =>
                                  setSelectedOptions((prev) => ({
                                    ...prev,
                                    [variant.value]: active ? '' : opt,
                                  }))
                                }
                                className={`rounded-md border px-3 py-1 text-xs cursor-pointer transition-colors ${
                                  active
                                    ? 'border-primary bg-primary/10 text-primary font-semibold'
                                    : 'border-border hover:border-primary/50'
                                }`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Stock & Shipping summary */}
              <div className="space-y-2 pt-2 border-t text-xs">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Package className="h-4 w-4 shrink-0" />
                  <span>
                    Tồn kho khả dụng:{' '}
                    <b className="text-foreground">{totalStock}</b> sản phẩm
                  </span>
                </div>
                {hasShippingInfo && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Truck className="h-4 w-4 shrink-0 text-emerald-600" />
                    <span>
                      Vận chuyển:{' '}
                      <b className="text-foreground">
                        {data.extra.shippingUnit || 'Tiêu chuẩn'}
                      </b>
                      {Number(data.extra.weight) > 0 &&
                        ` • ${data.extra.weight} gr`}
                      {Number(data.extra.width) > 0 &&
                        Number(data.extra.length) > 0 &&
                        Number(data.extra.height) > 0 &&
                        ` • ${data.extra.length}×${data.extra.width}×${data.extra.height} cm`}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Action buttons preview */}
            <div className="flex flex-wrap gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                className="flex-1 border-rose-500 text-rose-600 hover:bg-rose-50"
              >
                <ShoppingCart className="mr-2 h-4 w-4" />
                Thêm vào giỏ hàng
              </Button>
              <Button
                type="button"
                className="flex-1 bg-rose-600 hover:bg-rose-700 text-white"
              >
                Mua ngay
              </Button>
            </div>
          </div>
        </div>

        {/* Shop Strip */}
        <div className="rounded-xl border bg-card p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full overflow-hidden border shrink-0">
              <Image
                src="/nftt-1.png"
                width={44}
                height={44}
                alt="shop"
                className="object-cover w-full h-full"
              />
            </div>
            <div>
              <p className="text-sm font-semibold flex items-center gap-1.5">
                <Store className="h-4 w-4 text-primary" />
                Cửa hàng của bạn
              </p>
              <p className="text-xs text-muted-foreground">
                Phản hồi nhanh • Đang hoạt động
              </p>
            </div>
          </div>
          <Button type="button" variant="outline" size="sm">
            Xem gian hàng
          </Button>
        </div>

        {/* Specifications & Description */}
        <div className="rounded-xl border bg-card p-5 space-y-6">
          {/* Specs */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Chi tiết sản phẩm
            </h3>
            <div className="grid gap-y-2 gap-x-8 sm:grid-cols-2 text-xs">
              <div className="flex justify-between border-b pb-1.5">
                <span className="text-muted-foreground flex items-center gap-1">
                  <Tag className="h-3.5 w-3.5" /> Danh mục
                </span>
                <span className="font-medium text-right">
                  {data.categoryNames.length > 0
                    ? data.categoryNames.join(' > ')
                    : '—'}
                </span>
              </div>
              <div className="flex justify-between border-b pb-1.5">
                <span className="text-muted-foreground flex items-center gap-1">
                  <Award className="h-3.5 w-3.5" /> Thương hiệu
                </span>
                <span className="font-medium">
                  {data.brandName || 'Không có thương hiệu'}
                </span>
              </div>
              {filledCharacteristics.map((item) => (
                <div
                  key={item.label}
                  className="flex justify-between border-b pb-1.5"
                >
                  <span className="text-muted-foreground">{item.label}</span>
                  <span className="font-medium text-right">{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Description */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Mô tả sản phẩm
            </h3>
            {hasDescription ? (
              <div
                className="prose prose-sm max-w-none text-sm leading-relaxed break-words [&_img]:max-w-full [&_img]:rounded-lg"
                dangerouslySetInnerHTML={{ __html: data.description }}
              />
            ) : (
              <p className="text-xs text-muted-foreground italic">
                Chưa có nội dung mô tả sản phẩm.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
});

export const ProductPreviewPanel = memo(function ProductPreviewPanel({
  data,
}: ProductPreviewPanelProps) {
  const [viewMode, setViewMode] = useState<'mobile' | 'laptop'>('mobile');
  const [laptopModalOpen, setLaptopModalOpen] = useState(false);

  return (
    <Card className="p-3 space-y-3">
      {/* Device Switcher */}
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex rounded-lg border bg-muted/50 p-0.5">
          <button
            type="button"
            onClick={() => setViewMode('mobile')}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer transition-colors ${
              viewMode === 'mobile'
                ? 'bg-background text-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Smartphone className="h-3.5 w-3.5" />
            Mobile
          </button>
          <button
            type="button"
            onClick={() => setViewMode('laptop')}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer transition-colors ${
              viewMode === 'laptop'
                ? 'bg-background text-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Laptop className="h-3.5 w-3.5" />
            Laptop
          </button>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-7 px-2 text-xs"
          onClick={() => setLaptopModalOpen(true)}
        >
          <Maximize2 className="mr-1 h-3 w-3" />
          Toàn màn hình
        </Button>
      </div>

      {/* Inline Preview */}
      {viewMode === 'mobile' ? (
        <ProductPreviewContent data={data} mode="mobile" />
      ) : (
        <div className="space-y-2.5">
          {/* Scaled Laptop Preview Frame inside sidebar */}
          <div
            onClick={() => setLaptopModalOpen(true)}
            className="group relative rounded-lg border bg-muted/30 overflow-hidden cursor-pointer"
            title="Nhấn để mở xem trước Laptop toàn màn hình"
          >
            <div className="w-full h-[310px] overflow-hidden relative">
              <div className="origin-top-left scale-[0.34] w-[294%] pointer-events-none select-none">
                <ProductPreviewContent data={data} mode="laptop" />
              </div>
            </div>
            {/* Laptop base hinge */}
            <div className="h-2.5 bg-gray-800 rounded-b-lg flex items-center justify-center">
              <div className="h-1 w-10 rounded-full bg-gray-600" />
            </div>
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
              <span className="opacity-0 group-hover:opacity-100 transition-opacity rounded-full bg-background/95 px-3 py-1.5 text-xs font-medium shadow flex items-center gap-1.5">
                <Maximize2 className="h-3.5 w-3.5" />
                Mở rộng màn hình Laptop
              </span>
            </div>
          </div>
          <p className="text-[11px] text-center text-muted-foreground">
            Nhấn vào màn hình laptop hoặc nút <b>Toàn màn hình</b> để xem chi
            tiết kích thước thật.
          </p>
        </div>
      )}

      {/* Fullscreen Laptop / Mobile Preview Dialog */}
      <Dialog open={laptopModalOpen} onOpenChange={setLaptopModalOpen}>
        <DialogContent className="w-[96vw] max-w-6xl sm:max-w-6xl max-h-[94vh] overflow-y-auto rounded-2xl p-4 md:p-6">
          <DialogHeader className="flex flex-row items-center justify-between gap-4 pr-6">
            <DialogTitle className="text-base flex items-center gap-2">
              {viewMode === 'laptop' ? (
                <Laptop className="h-4 w-4 text-primary" />
              ) : (
                <Smartphone className="h-4 w-4 text-primary" />
              )}
              Xem trước trang sản phẩm (
              {viewMode === 'laptop' ? 'Laptop' : 'Mobile'})
            </DialogTitle>
            <div className="inline-flex rounded-lg border bg-muted/50 p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('laptop')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer ${
                  viewMode === 'laptop'
                    ? 'bg-background text-foreground shadow-xs'
                    : 'text-muted-foreground'
                }`}
              >
                <Laptop className="h-3.5 w-3.5" />
                Laptop
              </button>
              <button
                type="button"
                onClick={() => setViewMode('mobile')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer ${
                  viewMode === 'mobile'
                    ? 'bg-background text-foreground shadow-xs'
                    : 'text-muted-foreground'
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" />
                Mobile
              </button>
            </div>
          </DialogHeader>
          <div className="pt-2">
            <ProductPreviewContent data={data} mode={viewMode} />
          </div>
        </DialogContent>
      </Dialog>
    </Card>
  );
});
