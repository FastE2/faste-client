'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Copy, Ticket } from 'lucide-react';

import { toastify } from '@/components/ToastNotification';
import { getDefaultWidgetViewConfig } from '@/configs/widget-template';
import {
  getCoupons,
  getCouponStatus,
  type TCoupon,
} from '@/services/coupon.service';
import { Widget } from '@/types/widget';

interface DiscountWidgetProps {
  widget: Widget;
}

const FALLBACK_DISCOUNTS = [
  { id: -1, code: 'FREESHIP50K', label: 'Miễn phí vận chuyển', minOrderValue: 50000 },
  { id: -2, code: 'GIAM20K', label: 'Giảm 20.000₫', minOrderValue: 100000 },
  { id: -3, code: 'SALE30', label: 'Giảm 30%', minOrderValue: 200000 },
];

export default function DiscountWidget({ widget }: DiscountWidgetProps) {
  const defaults = getDefaultWidgetViewConfig(widget.type);
  const cfg = { ...defaults, ...(widget.viewConfig ?? {}) };
  const maxItems = Number(cfg.maxItems) || 4;

  const selectedCouponIds = useMemo<number[]>(
    () =>
      Array.isArray(cfg.couponIds)
        ? cfg.couponIds.map(Number).filter(Number.isFinite)
        : [],
    [cfg.couponIds],
  );

  const { data } = useQuery({
    queryKey: ['coupons', 'widget-discount'],
    queryFn: () => getCoupons({ page: 1, limit: 50 }),
    staleTime: 60_000,
    retry: false,
  });

  const displayCoupons = useMemo(() => {
    const apiCoupons: TCoupon[] = data?.data ?? [];
    if (apiCoupons.length > 0) {
      let filtered = apiCoupons;
      if (selectedCouponIds.length > 0) {
        const map = new Map(apiCoupons.map((c) => [c.id, c]));
        filtered = selectedCouponIds
          .map((id) => map.get(id))
          .filter((c): c is TCoupon => Boolean(c));
      } else {
        filtered = apiCoupons.filter((c) => getCouponStatus(c) === 'active');
        if (filtered.length === 0) filtered = apiCoupons;
      }
      return filtered.slice(0, maxItems).map((c) => ({
        id: c.id,
        code: c.code,
        label:
          c.discount?.valueType === 'PERCENTAGE'
            ? `Giảm ${Number(c.discount?.value ?? 0)}%`
            : `Giảm ${Number(c.discount?.value ?? 0).toLocaleString('vi-VN')}₫`,
        minOrderValue: c.minOrderValue,
      }));
    }
    return FALLBACK_DISCOUNTS.slice(0, maxItems);
  }, [data?.data, maxItems, selectedCouponIds]);

  const handleCopy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      toastify.success('Mã giảm giá', `Đã sao chép mã ${code}`);
    } catch {
      toastify.info('Mã giảm giá', `Mã: ${code}`);
    }
  };

  return (
    <section className="rounded-2xl border border-border/70 bg-card p-4 shadow-xs">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-foreground sm:text-base">
            {cfg.title || 'Mã giảm giá'}
          </h3>
          {cfg.subtitle && (
            <p className="text-xs text-muted-foreground">{cfg.subtitle}</p>
          )}
        </div>
        {cfg.showViewAll !== false && (
          <Link
            href="/user/voucher-wallet"
            className="text-xs font-semibold text-rose-600 hover:underline dark:text-rose-400"
          >
            Xem tất cả
          </Link>
        )}
      </div>
      <div className="flex gap-2.5 overflow-x-auto pb-1">
        {displayCoupons.map((discount) => (
          <button
            key={discount.id}
            type="button"
            onClick={() => void handleCopy(discount.code)}
            className="group w-48 shrink-0 cursor-pointer rounded-xl border border-dashed border-rose-500/40 bg-rose-500/5 p-3 text-left transition-colors hover:border-rose-500 hover:bg-rose-500/10"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 items-start gap-2">
                <Ticket className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-mono text-xs font-bold text-rose-600 dark:text-rose-400">
                    {discount.code}
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-foreground">
                    {discount.label}
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground tabular-nums">
                    Đơn tối thiểu{' '}
                    {discount.minOrderValue.toLocaleString('vi-VN')}₫
                  </p>
                </div>
              </div>
              <Copy className="h-3.5 w-3.5 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
