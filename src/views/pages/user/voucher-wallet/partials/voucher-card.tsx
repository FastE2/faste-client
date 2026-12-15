'use client';

import { useState } from 'react';
import Link from 'next/link';
import dayjs from 'dayjs';
import {
  Check,
  Clock,
  Copy,
  Percent,
  ShoppingBag,
  Tag,
} from 'lucide-react';

import { toastify } from '@/components/ToastNotification';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { getCouponStatus, type TCoupon } from '@/services/coupon.service';

interface VoucherCardProps {
  coupon: TCoupon;
}

function formatCompactVnd(value: number) {
  if (value >= 1_000_000) {
    const m = value / 1_000_000;
    return `${Number.isInteger(m) ? m : m.toFixed(1)}tr₫`;
  }
  if (value >= 1_000) {
    const k = value / 1_000;
    return `${Number.isInteger(k) ? k : k.toFixed(0)}k₫`;
  }
  return `${value.toLocaleString('vi-VN')}₫`;
}

export function VoucherCard({ coupon }: VoucherCardProps) {
  const [copied, setCopied] = useState(false);

  const status = getCouponStatus(coupon);
  const isPercentage = coupon.discount?.valueType === 'PERCENTAGE';
  const discountValue = Number(coupon.discount?.value ?? 0);
  const isUsable = status === 'active';

  const headline = isPercentage
    ? `Giảm ${discountValue}%`
    : `Giảm ${discountValue.toLocaleString('vi-VN')}₫`;

  const stubValue = isPercentage
    ? `-${discountValue}%`
    : `-${formatCompactVnd(discountValue)}`;

  const endDate = dayjs(coupon.endAt);
  const daysLeft = endDate.diff(dayjs(), 'day');
  const expiryLabel =
    status === 'expired'
      ? `Đã hết hạn (${endDate.format('DD/MM/YYYY')})`
      : status === 'upcoming'
        ? `Bắt đầu: ${dayjs(coupon.startAt).format('DD/MM/YYYY')}`
        : daysLeft <= 3 && daysLeft >= 0
          ? `Còn ${Math.max(1, daysLeft)} ngày (${endDate.format('DD/MM')})`
          : `HSD: ${endDate.format('DD/MM/YYYY')}`;

  const statusBadge = {
    active: {
      label: 'Đang hoạt động',
      className:
        'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
    },
    upcoming: {
      label: 'Sắp diễn ra',
      className: 'bg-sky-500/10 text-sky-700 dark:text-sky-400',
    },
    expired: {
      label: 'Hết hạn',
      className: 'bg-muted text-muted-foreground',
    },
    inactive: {
      label: 'Tạm ngưng',
      className: 'bg-muted text-muted-foreground',
    },
  }[status];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(coupon.code);
      setCopied(true);
      toastify.success('Kho Voucher', `Đã sao chép mã ${coupon.code}`);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toastify.error('Kho Voucher', 'Không thể sao chép mã.');
    }
  };

  return (
    <div
      className={cn(
        'group flex overflow-hidden rounded-2xl border border-border/70 bg-card shadow-xs transition-all hover:border-rose-500/40 hover:shadow-sm',
        !isUsable && 'opacity-70',
      )}
    >
      {/* Left Ticket Stub */}
      <div
        className={cn(
          'relative flex w-28 shrink-0 flex-col items-center justify-center px-2 py-4 text-white sm:w-32',
          isUsable
            ? isPercentage
              ? 'bg-gradient-to-br from-rose-600 to-rose-500'
              : 'bg-gradient-to-br from-emerald-600 to-teal-500'
            : 'bg-muted-foreground/60',
        )}
      >
        <div className="mb-1.5 flex h-8 w-8 items-center justify-center rounded-xl bg-white/15">
          {isPercentage ? (
            <Percent className="h-4 w-4" />
          ) : (
            <Tag className="h-4 w-4" />
          )}
        </div>
        <span className="text-center text-lg font-extrabold tracking-tight tabular-nums">
          {stubValue}
        </span>
        <span className="mt-0.5 text-[10px] font-medium uppercase tracking-wider text-white/85">
          {isPercentage ? 'Giảm %' : 'Giảm tiền'}
        </span>

        {/* Decorative Ticket Notches */}
        <span className="absolute -right-2 top-3 h-4 w-4 rounded-full bg-card" />
        <span className="absolute -right-2 bottom-3 h-4 w-4 rounded-full bg-card" />
      </div>

      {/* Right Content */}
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-3 p-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center rounded-md border border-dashed border-rose-500/40 bg-rose-500/5 px-2 py-0.5 font-mono text-xs font-bold tracking-wide text-rose-600 dark:text-rose-400">
              {coupon.code}
            </span>
            <Badge
              variant="secondary"
              className={cn(
                'rounded-full text-[11px] font-medium',
                statusBadge.className,
              )}
            >
              {statusBadge.label}
            </Badge>
          </div>

          <h3 className="text-sm font-bold text-foreground sm:text-base">
            {headline}
          </h3>

          <p className="text-xs text-muted-foreground tabular-nums">
            {coupon.minOrderValue > 0
              ? `Đơn tối thiểu ${coupon.minOrderValue.toLocaleString('vi-VN')}₫`
              : 'Áp dụng cho mọi đơn hàng'}
            {' • '}
            Còn {coupon.totalQuantity} lượt (tối đa {coupon.perUserLimit}/người)
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-2.5">
          <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
            <Clock className="h-3.5 w-3.5 shrink-0" />
            {expiryLabel}
          </span>

          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 rounded-lg border-border/70 px-2.5 text-xs"
              onClick={() => void handleCopy()}
            >
              {copied ? (
                <>
                  <Check className="mr-1 h-3.5 w-3.5 text-emerald-600" />
                  Đã chép
                </>
              ) : (
                <>
                  <Copy className="mr-1 h-3.5 w-3.5" />
                  Sao chép
                </>
              )}
            </Button>

            {isUsable && (
              <Button
                asChild
                size="sm"
                className="h-8 rounded-lg bg-rose-600 px-3 text-xs font-semibold text-white hover:bg-rose-700"
              >
                <Link href={`/cart?coupon=${encodeURIComponent(coupon.code)}`}>
                  <ShoppingBag className="mr-1 h-3.5 w-3.5" />
                  Dùng ngay
                </Link>
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
