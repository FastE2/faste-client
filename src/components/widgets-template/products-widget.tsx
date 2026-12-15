'use client';

import { useEffect, useMemo, useState } from 'react';
import { getDefaultWidgetViewConfig } from '@/configs/widget-template';
import { cn } from '@/lib/utils';
import { getAllProductsPublicByShop } from '@/services/product.service';
import { Widget } from '@/types/widget';
import CartProduct from '../CardProduct';

interface ProductsWidgetProps {
  widget: Widget;
  data?: any;
  shopId?: number | null;
}

const FALLBACK_PRODUCTS = [
  {
    name: 'iPhone 15 Pro Max',
    basePrice: '29990000',
    slugId: '#',
    images: [''],
  },
  {
    name: 'Samsung Galaxy S24',
    basePrice: '22990000',
    slugId: '#',
    images: [''],
  },
  {
    name: 'MacBook Air M3',
    basePrice: '28990000',
    slugId: '#',
    images: [''],
  },
  {
    name: 'iPad Pro 2024',
    basePrice: '24990000',
    slugId: '#',
    images: [''],
  },
];

export default function ProductsWidget({
  widget,
  shopId,
}: ProductsWidgetProps) {
  const [dataProducts, setDataProducts] = useState<any[]>([]);
  const defaults = getDefaultWidgetViewConfig(widget.type);
  const cfg = { ...defaults, ...(widget.viewConfig ?? {}) };

  const title = cfg.title || 'Sản phẩm nổi bật';
  const limit = Number(cfg.limit) || 8;
  const columns = Number(cfg.columns) || 4;
  const showViewAll = cfg.showViewAll !== false;

  const selectedProductIds = useMemo<number[]>(
    () =>
      Array.isArray(cfg.productIds)
        ? cfg.productIds.map(Number).filter(Number.isFinite)
        : [],
    [cfg.productIds],
  );

  useEffect(() => {
    let active = true;
    const fetchProductByShop = async (id: number) => {
      const res = await getAllProductsPublicByShop(id);
      if (active && !res.error) {
        const list = res?.data?.data ?? [];
        setDataProducts(Array.isArray(list) ? list : []);
      }
    };

    if (shopId) {
      void fetchProductByShop(shopId);
    } else {
      setDataProducts(FALLBACK_PRODUCTS);
    }

    return () => {
      active = false;
    };
  }, [shopId]);

  const gridColsClass =
    columns === 2
      ? 'grid-cols-2'
      : columns === 3
        ? 'grid-cols-2 sm:grid-cols-3'
        : columns === 6
          ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6'
          : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4';

  const displayedProducts = useMemo(() => {
    if (selectedProductIds.length > 0 && shopId) {
      const productMap = new Map(
        dataProducts.map((item) => [Number(item.id), item]),
      );
      const picked = selectedProductIds
        .map((id) => productMap.get(id))
        .filter(Boolean);
      return picked.slice(0, limit);
    }
    return dataProducts.slice(0, limit);
  }, [dataProducts, limit, selectedProductIds, shopId]);

  return (
    <section className="rounded-2xl border border-border/70 bg-card p-4 shadow-xs">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-foreground sm:text-base">
          {title}
        </h3>
        {showViewAll && (
          <span className="text-xs font-semibold text-rose-600 dark:text-rose-400">
            Xem tất cả
          </span>
        )}
      </div>
      <div className={cn('grid gap-3', gridColsClass)}>
        {displayedProducts.length > 0 ? (
          displayedProducts.map((product, index) => (
            <CartProduct key={product.id ?? index} data={product} />
          ))
        ) : (
          <div className="col-span-full py-8 text-center text-xs text-muted-foreground">
            Chưa có sản phẩm nào để hiển thị.
          </div>
        )}
      </div>
    </section>
  );
}
