'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, ShoppingBag, ShoppingCart, Trash2 } from 'lucide-react';

import { toastify } from '@/components/ToastNotification';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  calculateCouponDiscount,
  getCoupons,
  getCouponStatus,
  type TCoupon,
} from '@/services/coupon.service';
import { ShopSection } from './partials/shop-section';
import { SummaryCard } from './partials/summary-card';
import CartPageSkeleton from './partials/CartPageSkeleton';
import { useCartController } from './use-cart-controller';

export default function CartPage() {
  const { t } = useTranslation();
  const searchParams = useSearchParams();
  const cart = useCartController();
  const [appliedCoupon, setAppliedCoupon] = useState<TCoupon | null>(null);
  const prefilledCodeRef = useRef(false);

  const { data: couponData } = useQuery({
    queryKey: ['coupons', 'cart'],
    queryFn: () => getCoupons({ page: 1, limit: 20 }),
    staleTime: 60_000,
    retry: false,
  });

  const allCoupons = useMemo<TCoupon[]>(
    () => couponData?.data ?? [],
    [couponData?.data],
  );
  const activeCoupons = useMemo(
    () => allCoupons.filter((coupon) => getCouponStatus(coupon) === 'active'),
    [allCoupons],
  );

  // Auto-apply coupon if navigated from /user/voucher-wallet?coupon=CODE
  useEffect(() => {
    if (prefilledCodeRef.current || allCoupons.length === 0) return;
    const codeParam = searchParams.get('coupon')?.trim().toUpperCase();
    if (!codeParam) return;
    const matched = allCoupons.find(
      (c) => c.code.toUpperCase() === codeParam && getCouponStatus(c) === 'active',
    );
    if (matched) {
      prefilledCodeRef.current = true;
      setAppliedCoupon(matched);
      toastify.success('Mã giảm giá', `Đã chọn sẵn mã ${matched.code}.`);
    }
  }, [allCoupons, searchParams]);

  const handleApplyCoupon = useCallback(
    (rawCode: string) => {
      const normalized = rawCode.trim().toUpperCase();
      const matched = allCoupons.find(
        (c) => c.code.toUpperCase() === normalized,
      );
      if (!matched) {
        toastify.error(
          'Mã giảm giá',
          `Mã "${normalized}" không tồn tại hoặc đã bị xóa.`,
        );
        return;
      }

      const evaluation = calculateCouponDiscount(matched, cart.subtotal);
      if (!evaluation.valid) {
        toastify.error(
          'Mã giảm giá',
          evaluation.reason || 'Không thể áp dụng mã giảm giá này.',
        );
        return;
      }

      setAppliedCoupon(matched);
      toastify.success(
        'Mã giảm giá',
        `Áp dụng mã ${matched.code} thành công (-${evaluation.discountAmount.toLocaleString('vi-VN')}₫).`,
      );
    },
    [allCoupons, cart.subtotal],
  );

  const handleRemoveCoupon = useCallback(() => {
    setAppliedCoupon(null);
    toastify.info('Mã giảm giá', 'Đã gỡ mã giảm giá.');
  }, []);

  const couponEvaluation = useMemo(
    () =>
      appliedCoupon
        ? calculateCouponDiscount(appliedCoupon, cart.subtotal)
        : { valid: false, discountAmount: 0 },
    [appliedCoupon, cart.subtotal],
  );

  const effectiveDiscount = couponEvaluation.valid
    ? couponEvaluation.discountAmount
    : 0;
  const effectiveTotal = Math.max(0, cart.total - effectiveDiscount);

  const allItems = useMemo(
    () => cart.groups.flatMap((group) => group.cartItems),
    [cart.groups],
  );
  const eagerImageIds = useMemo(
    () => new Set(allItems.slice(0, 2).map((item) => item.id)),
    [allItems],
  );
  const allSelected =
    allItems.length > 0 && allItems.every((item) => cart.selectedIds.has(item.id));

  if (cart.isLoading) return <CartPageSkeleton />;

  return (
    <main className="min-h-[calc(100vh-140px)] bg-muted/25">
      <div className="mx-auto max-w-7xl px-4 py-6 pb-16 sm:px-6">
        {/* Page Header */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-600 dark:text-rose-400">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                  {t('navigation.cart')}
                </h1>
                <span className="inline-flex items-center rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground tabular-nums">
                  {allItems.length} {t('navigation.products')}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
                Kiểm tra sản phẩm và số lượng trước khi thanh toán
              </p>
            </div>
          </div>

          <Button
            asChild
            variant="outline"
            size="sm"
            className="rounded-xl border-border/70 bg-card hover:bg-muted/60"
          >
            <Link href="/product">
              <ArrowLeft className="mr-1.5 h-4 w-4" />
              Tiếp tục mua sắm
            </Link>
          </Button>
        </div>

        {cart.groups.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border/80 bg-card px-6 py-20 text-center shadow-xs">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-600 dark:text-rose-400">
              <ShoppingCart className="h-8 w-8" />
            </div>
            <h2 className="text-lg font-semibold text-foreground">
              {t('cart.emptyCart')}
            </h2>
            <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">
              Giỏ hàng của bạn hiện chưa có sản phẩm nào. Khám phá hàng ngàn ưu đãi hấp dẫn ngay hôm nay.
            </p>
            <Button
              asChild
              className="mt-6 h-10 rounded-xl bg-rose-600 px-6 font-semibold text-white hover:bg-rose-700"
            >
              <Link href="/product">Khám phá sản phẩm</Link>
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            {/* Cart Items Column */}
            <div className="space-y-4 lg:col-span-8">
              {/* Select-All & Column Headers */}
              <div className="flex items-center gap-3 rounded-2xl border border-border/70 bg-card px-4 py-3.5 shadow-xs">
                <Checkbox
                  id="cart-select-all"
                  checked={allSelected}
                  onCheckedChange={(checked) => cart.selectAll(Boolean(checked))}
                />
                <label
                  htmlFor="cart-select-all"
                  className="flex-1 cursor-pointer select-none text-sm font-medium text-foreground"
                >
                  Chọn tất cả ({allItems.length})
                </label>

                <div className="hidden items-center gap-4 text-xs font-medium text-muted-foreground md:flex">
                  <div className="w-24 text-right">{t('cart.unitPrice')}</div>
                  <div className="w-28 text-center">{t('cart.quantity')}</div>
                  <div className="w-28 text-right">{t('cart.totalPrice')}</div>
                  <div className="flex w-8 justify-center">
                    <Trash2 className="h-4 w-4 text-muted-foreground/70" />
                  </div>
                </div>
              </div>

              {/* Shop Groups */}
              <div className="space-y-4">
                {cart.groups.map((group) => (
                  <ShopSection
                    key={group.shop.shopid}
                    cartShop={group}
                    selectedIds={cart.selectedIds}
                    eagerImageIds={eagerImageIds}
                    onQuantityChange={cart.changeQuantity}
                    onDelete={cart.removeItem}
                    onSelect={cart.selectItem}
                    onSelectAll={cart.selectShop}
                  />
                ))}
              </div>
            </div>

            {/* Order Summary Column */}
            <div className="lg:col-span-4">
              <SummaryCard
                subtotal={cart.subtotal}
                shipping={0}
                discount={effectiveDiscount}
                total={effectiveTotal}
                selectedItems={cart.selectedItems}
                onCheckout={cart.checkout}
                isPending={cart.isCheckingOut}
                coupons={activeCoupons}
                appliedCoupon={couponEvaluation.valid ? appliedCoupon : null}
                onApplyCoupon={handleApplyCoupon}
                onRemoveCoupon={handleRemoveCoupon}
              />
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
