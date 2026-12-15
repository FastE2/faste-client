'use client';

import { memo } from 'react';
import Link from 'next/link';
import { ChevronRight, Store, Truck } from 'lucide-react';

import { Checkbox } from '@/components/ui/checkbox';
import { CartItem } from './cart-item';
import type { CartShopGroup } from '../cart.types';

interface ShopSectionProps {
  cartShop: CartShopGroup;
  selectedIds: Set<number>;
  eagerImageIds: Set<number>;
  onQuantityChange: (id: number, skuId: number, quantity: number) => void;
  onDelete: (id: number) => void;
  onSelect: (id: number, selected: boolean) => void;
  onSelectAll: (shop: CartShopGroup, selected: boolean) => void;
}

export const ShopSection = memo(function ShopSection({
  cartShop,
  selectedIds,
  eagerImageIds,
  onQuantityChange,
  onDelete,
  onSelect,
  onSelectAll,
}: ShopSectionProps) {
  const allSelected =
    cartShop.cartItems.length > 0 &&
    cartShop.cartItems.every((item) => selectedIds.has(item.id));

  const shopNameContent = (
    <span className="inline-flex items-center gap-2 font-semibold text-foreground transition-colors group-hover:text-rose-600 dark:group-hover:text-rose-400">
      <Store className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
      <span className="truncate">{cartShop.shop.name}</span>
      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
    </span>
  );

  return (
    <section className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-xs">
      {/* Shop Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-muted/30 px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <Checkbox
            checked={allSelected}
            onCheckedChange={(checked) =>
              onSelectAll(cartShop, Boolean(checked))
            }
            aria-label={`Chọn tất cả sản phẩm của ${cartShop.shop.name}`}
          />

          {cartShop.shop.slug ? (
            <Link
              href={`/shop/${cartShop.shop.slug}`}
              className="group min-w-0 truncate text-sm"
            >
              {shopNameContent}
            </Link>
          ) : (
            <div className="group min-w-0 truncate text-sm">
              {shopNameContent}
            </div>
          )}

          <span className="hidden rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground tabular-nums sm:inline-flex">
            {cartShop.cartItems.length} SP
          </span>
        </div>

        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
          <Truck className="h-3.5 w-3.5" />
          Free Ship Extra
        </span>
      </div>

      {/* Cart Items */}
      <div className="divide-y divide-border/60">
        {cartShop.cartItems.map((item) => (
          <CartItem
            key={item.id}
            item={item}
            selected={selectedIds.has(item.id)}
            eagerImage={eagerImageIds.has(item.id)}
            onQuantityChange={onQuantityChange}
            onDelete={onDelete}
            onSelect={onSelect}
          />
        ))}
      </div>
    </section>
  );
});
