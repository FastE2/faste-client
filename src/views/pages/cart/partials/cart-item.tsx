'use client';

import { memo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { Minus, Plus, Trash2, Truck } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';
import { formatCurrencyWithExchange } from '@/utils';
import type { CartItemData } from '../cart.types';

interface CartItemProps {
  item: CartItemData;
  selected: boolean;
  eagerImage: boolean;
  onQuantityChange: (id: number, skuId: number, quantity: number) => void;
  onDelete: (id: number) => void;
  onSelect: (id: number, selected: boolean) => void;
}

export const CartItem = memo(function CartItem({
  item,
  selected,
  eagerImage,
  onQuantityChange,
  onDelete,
  onSelect,
}: CartItemProps) {
  const { i18n, t } = useTranslation();
  const formatPrice = (price: number) =>
    formatCurrencyWithExchange(price, {
      language: i18n.language as 'vi' | 'en' | 'cn' | 'kr',
    });

  const attributeEntries = item.sku.attributes
    ? Object.entries(item.sku.attributes)
    : [];
  const productHref = item.sku.product.slugId
    ? `/product/${item.sku.product.slugId}`
    : null;
  const imageSrc =
    item.sku.image || item.sku.product.images?.[0] || '/nftt-1.webp';
  const lineTotal = item.sku.price * item.quantity;
  const isLowStock = item.sku.quantity > 0 && item.sku.quantity <= 5;

  const thumbnail = (
    <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-border/60 bg-muted/40">
      <Image
        src={imageSrc}
        alt={item.sku.product.name}
        fill
        sizes="80px"
        loading={eagerImage ? 'eager' : 'lazy'}
        className="object-cover transition-transform duration-300 group-hover/item:scale-105"
      />
    </div>
  );

  return (
    <div
      className={cn(
        'group/item flex flex-col gap-3 px-4 py-4 transition-colors md:flex-row md:items-center md:gap-4',
        selected ? 'bg-rose-500/[0.03] dark:bg-rose-500/[0.05]' : 'bg-card',
      )}
    >
      {/* Left: Checkbox + Thumbnail + Product Info */}
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <Checkbox
          checked={selected}
          onCheckedChange={(checked) => onSelect(item.id, Boolean(checked))}
          className="mt-1.5"
          aria-label={`Chọn ${item.sku.product.name}`}
        />

        {productHref ? (
          <Link href={productHref} className="shrink-0">
            {thumbnail}
          </Link>
        ) : (
          thumbnail
        )}

        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          {productHref ? (
            <Link
              href={productHref}
              className="line-clamp-2 text-sm font-medium leading-snug text-foreground transition-colors hover:text-rose-600 dark:hover:text-rose-400"
            >
              {item.sku.product.name}
            </Link>
          ) : (
            <h3 className="line-clamp-2 text-sm font-medium leading-snug text-foreground">
              {item.sku.product.name}
            </h3>
          )}

          {/* Attributes */}
          {attributeEntries.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {attributeEntries.map(([key, value]) => (
                <span
                  key={key}
                  className="inline-flex items-center rounded-md bg-muted/80 px-2 py-0.5 text-[11px] font-medium text-muted-foreground"
                >
                  {key}: {value}
                </span>
              ))}
            </div>
          )}

          {/* Delivery & Stock Info */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Truck className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
              {t('cart.deliveryEstimation')}
            </span>
            {isLowStock && (
              <span className="font-medium text-amber-600 dark:text-amber-400">
                Chỉ còn {item.sku.quantity} sản phẩm
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Right: Price + Stepper + Total + Delete */}
      <div className="flex items-center justify-between gap-3 pl-7 md:justify-end md:gap-4 md:pl-0">
        {/* Mobile Price Display */}
        <div className="flex flex-col md:hidden">
          <span className="text-sm font-bold text-rose-600 dark:text-rose-400 tabular-nums">
            {formatPrice(lineTotal)}
          </span>
          {item.quantity > 1 && (
            <span className="text-[11px] text-muted-foreground tabular-nums">
              {formatPrice(item.sku.price)} / SP
            </span>
          )}
        </div>

        {/* Desktop Unit Price */}
        <div className="hidden w-24 text-right text-sm font-medium text-muted-foreground tabular-nums md:block">
          {formatPrice(item.sku.price)}
        </div>

        {/* Quantity Stepper */}
        <div className="flex items-center gap-2 md:w-28 md:justify-center">
          <div className="inline-flex items-center rounded-xl border border-border/80 bg-background p-0.5">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-7 w-7 rounded-lg text-muted-foreground hover:text-foreground"
              disabled={item.quantity <= 1}
              aria-label="Giảm số lượng"
              onClick={() =>
                onQuantityChange(
                  item.id,
                  item.skuId,
                  Math.max(1, item.quantity - 1),
                )
              }
            >
              <Minus className="h-3.5 w-3.5" />
            </Button>

            <span className="w-8 text-center text-sm font-semibold text-foreground tabular-nums">
              {item.quantity}
            </span>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-7 w-7 rounded-lg text-muted-foreground hover:text-foreground"
              disabled={item.quantity >= item.sku.quantity}
              aria-label="Tăng số lượng"
              onClick={() =>
                onQuantityChange(
                  item.id,
                  item.skuId,
                  Math.min(item.sku.quantity, item.quantity + 1),
                )
              }
            >
              <Plus className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        {/* Desktop Line Total */}
        <div className="hidden w-28 text-right text-sm font-bold text-rose-600 dark:text-rose-400 tabular-nums md:block">
          {formatPrice(lineTotal)}
        </div>

        {/* Delete Button */}
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-8 w-8 shrink-0 rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
          aria-label={`Xóa ${item.sku.product.name}`}
          onClick={() => onDelete(item.id)}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
});
