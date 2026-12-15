'use client';

import React, { useCallback, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  Check,
  Loader2,
  ShieldCheck,
  TicketPercent,
  Truck,
  X,
} from 'lucide-react';

import { toastify } from '@/components/ToastNotification';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { ROUTE_CONFIG } from '@/configs/router';
import { cn } from '@/lib/utils';
import type { TCoupon } from '@/services/coupon.service';
import { formatCurrencyWithExchange } from '@/utils';

interface SummaryCardProps {
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
  selectedItems: unknown[];
  onCheckout?: () => void;
  onOrder?: () => void;
  isPending?: boolean;
  coupons?: TCoupon[];
  appliedCoupon?: TCoupon | null;
  onApplyCoupon?: (code: string) => void;
  onRemoveCoupon?: () => void;
}

function formatCouponShort(coupon: TCoupon) {
  const value = Number(coupon.discount?.value ?? 0);
  if (coupon.discount?.valueType === 'PERCENTAGE') {
    return `-${value}%`;
  }
  if (value >= 1000) {
    return `-${Math.round(value / 1000)}k`;
  }
  return `-${value}₫`;
}

function SummaryCardComponent({
  subtotal,
  shipping,
  discount,
  total,
  selectedItems,
  onCheckout,
  onOrder,
  isPending = false,
  coupons = [],
  appliedCoupon = null,
  onApplyCoupon,
  onRemoveCoupon,
}: SummaryCardProps) {
  const pathname = usePathname();
  const { t, i18n } = useTranslation();
  const [promoCode, setPromoCode] = useState('');

  const formatPrice = useCallback(
    (price: number) =>
      formatCurrencyWithExchange(price, {
        language: i18n.language as 'vi' | 'en' | 'cn' | 'kr',
      }),
    [i18n.language],
  );

  const isCartPage =
    pathname.endsWith(ROUTE_CONFIG.CART) || pathname === ROUTE_CONFIG.CART;
  const disableCheckout = selectedItems.length <= 0 || isPending;

  const handleApplyPromo = () => {
    const trimmed = promoCode.trim();
    if (!trimmed) {
      toastify.info('Mã giảm giá', 'Vui lòng nhập mã khuyến mãi.');
      return;
    }
    if (onApplyCoupon) {
      onApplyCoupon(trimmed);
      setPromoCode('');
      return;
    }
    toastify.info(
      'Mã giảm giá',
      `Mã "${trimmed.toUpperCase()}" sẽ được áp dụng ở bước thanh toán.`,
    );
  };

  return (
    <aside className="sticky top-24 rounded-2xl border border-border/70 bg-card p-5 shadow-xs">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-bold text-foreground">
          Tóm tắt đơn hàng
        </h2>
        <span className="rounded-full bg-rose-500/10 px-2.5 py-0.5 text-xs font-semibold text-rose-600 dark:text-rose-400 tabular-nums">
          {selectedItems.length} đã chọn
        </span>
      </div>

      {/* Promo Code */}
      <div className="mt-4 rounded-xl border border-border/60 bg-muted/30 p-3">
        <label
          htmlFor="cart-promo-code"
          className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-foreground"
        >
          <TicketPercent className="h-4 w-4 text-rose-600 dark:text-rose-400" />
          {t('cart.promoCode')}
        </label>
        <div className="flex gap-2">
          <Input
            id="cart-promo-code"
            value={promoCode}
            onChange={(e) => setPromoCode(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleApplyPromo();
            }}
            placeholder={t('cart.enterPromoCode')}
            className="h-9 rounded-lg border-border/70 bg-background text-sm"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleApplyPromo}
            className="h-9 shrink-0 rounded-lg border-border/70 px-3.5 font-medium"
          >
            {t('common.apply')}
          </Button>
        </div>

        {/* Applied Coupon Pill */}
        {appliedCoupon && (
          <div className="mt-2.5 flex items-center justify-between gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1.5 text-xs text-emerald-700 dark:text-emerald-400">
            <span className="flex items-center gap-1.5 font-medium">
              <Check className="h-3.5 w-3.5 shrink-0" />
              <code className="font-mono font-bold">{appliedCoupon.code}</code>
              <span>({formatCouponShort(appliedCoupon)})</span>
            </span>
            {onRemoveCoupon && (
              <button
                type="button"
                onClick={onRemoveCoupon}
                aria-label="Gỡ mã giảm giá"
                className="rounded p-0.5 hover:bg-emerald-500/20"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        )}

        {/* Quick-Pick Available Coupons */}
        {coupons.length > 0 && onApplyCoupon && (
          <div className="mt-3 space-y-1.5">
            <p className="text-[11px] font-medium text-muted-foreground">
              Mã khả dụng ({coupons.length}):
            </p>
            <div className="flex flex-wrap gap-1.5">
              {coupons.slice(0, 6).map((coupon) => {
                const isSelected = appliedCoupon?.id === coupon.id;
                const meetsMin = subtotal >= coupon.minOrderValue && subtotal > 0;
                return (
                  <button
                    key={coupon.id}
                    type="button"
                    onClick={() =>
                      isSelected && onRemoveCoupon
                        ? onRemoveCoupon()
                        : onApplyCoupon(coupon.code)
                    }
                    title={
                      coupon.minOrderValue > 0
                        ? `Đơn tối thiểu ${coupon.minOrderValue.toLocaleString('vi-VN')}₫`
                        : 'Áp dụng mọi đơn hàng'
                    }
                    className={cn(
                      'inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-medium transition-colors',
                      isSelected
                        ? 'border-rose-500 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                        : meetsMin
                          ? 'border-border/80 bg-background text-foreground hover:border-rose-500/50 hover:text-rose-600'
                          : 'border-dashed border-border/70 bg-background/60 text-muted-foreground hover:border-border',
                    )}
                  >
                    <span className="font-mono font-semibold">{coupon.code}</span>
                    <span className="text-rose-600 dark:text-rose-400">
                      {formatCouponShort(coupon)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <Separator className="my-4 bg-border/60" />

      {/* Price Breakdown */}
      <div className="space-y-2.5 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">
            {t('cart.totalProductPrice')}
          </span>
          <span className="font-medium text-foreground tabular-nums">
            {formatPrice(subtotal)}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-muted-foreground">
            <Truck className="h-3.5 w-3.5" />
            {t('cart.shippingFee')}
          </span>
          {shipping === 0 ? (
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              Miễn phí
            </span>
          ) : (
            <span className="font-medium text-foreground tabular-nums">
              {formatPrice(shipping)}
            </span>
          )}
        </div>

        {discount > 0 && (
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">{t('cart.discount')}</span>
            <span className="font-medium text-emerald-600 dark:text-emerald-400 tabular-nums">
              -{formatPrice(discount)}
            </span>
          </div>
        )}
      </div>

      <Separator className="my-4 bg-border/60" />

      {/* Total */}
      <div className="mb-5">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-sm font-semibold text-foreground">
            {t('cart.totalPayment')}
          </span>
          <span className="text-2xl font-bold tracking-tight text-rose-600 dark:text-rose-400 tabular-nums">
            {formatPrice(total)}
          </span>
        </div>
        <p className="mt-1 text-right text-[11px] text-muted-foreground">
          ({t('cart.vatIncluded')})
        </p>
      </div>

      {/* Primary CTA */}
      <Button
        type="button"
        disabled={disableCheckout}
        className="h-11 w-full rounded-xl bg-rose-600 font-semibold text-white shadow-xs transition-all hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
        onClick={isCartPage ? onCheckout : onOrder}
        aria-busy={isPending}
      >
        {isPending ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Đang xử lý...
          </>
        ) : (
          <>
            {isCartPage ? t('cart.checkout') : t('checkout.placeOrder')} (
            {selectedItems.length})
            <ArrowRight className="ml-1.5 h-4 w-4" />
          </>
        )}
      </Button>

      {/* Buyer Protection */}
      <div className="mt-4 flex items-center justify-center gap-1.5 text-center text-[11px] text-muted-foreground">
        <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
        <span>Thanh toán an toàn • Hỗ trợ đổi trả trong 7 ngày</span>
      </div>
    </aside>
  );
}

export const SummaryCard = React.memo(SummaryCardComponent);
