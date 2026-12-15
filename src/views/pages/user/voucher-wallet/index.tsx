'use client';

import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import {
  AlertCircle,
  RefreshCw,
  Search,
  TicketPercent,
} from 'lucide-react';

import { toastify } from '@/components/ToastNotification';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import {
  getCoupons,
  getCouponStatus,
  type TCoupon,
} from '@/services/coupon.service';
import { VoucherCard } from './partials/voucher-card';

type FilterTab = 'all' | 'active' | 'percentage' | 'fixed' | 'expiring';

const FILTER_TABS: Array<{ id: FilterTab; label: string }> = [
  { id: 'all', label: 'Tất cả' },
  { id: 'active', label: 'Đang hoạt động' },
  { id: 'percentage', label: 'Giảm %' },
  { id: 'fixed', label: 'Giảm tiền mặt' },
  { id: 'expiring', label: 'Sắp hết hạn' },
];

export function VoucherWalletPage() {
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [searchCode, setSearchCode] = useState('');

  const {
    data,
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ['coupons', 'voucher-wallet'],
    queryFn: () => getCoupons({ page: 1, limit: 50 }),
    staleTime: 60_000,
  });

  const coupons = useMemo<TCoupon[]>(() => data?.data ?? [], [data?.data]);

  const activeCount = useMemo(
    () => coupons.filter((c) => getCouponStatus(c) === 'active').length,
    [coupons],
  );

  const filteredCoupons = useMemo(() => {
    const q = searchCode.trim().toLowerCase();
    return coupons.filter((coupon) => {
      if (q && !coupon.code.toLowerCase().includes(q)) return false;
      const status = getCouponStatus(coupon);
      if (activeTab === 'active') return status === 'active';
      if (activeTab === 'percentage')
        return coupon.discount?.valueType === 'PERCENTAGE';
      if (activeTab === 'fixed')
        return coupon.discount?.valueType === 'FIXED';
      if (activeTab === 'expiring') {
        if (status !== 'active') return false;
        const daysLeft = dayjs(coupon.endAt).diff(dayjs(), 'day');
        return daysLeft >= 0 && daysLeft <= 7;
      }
      return true;
    });
  }, [activeTab, coupons, searchCode]);

  const handleFindCode = () => {
    const q = searchCode.trim().toUpperCase();
    if (!q) {
      toastify.info('Kho Voucher', 'Nhập mã giảm giá để tìm kiếm.');
      return;
    }
    const found = coupons.find((c) => c.code.toUpperCase() === q);
    if (found) {
      toastify.success('Kho Voucher', `Đã tìm thấy mã ${found.code}!`);
    } else {
      toastify.error('Kho Voucher', `Không tìm thấy mã "${q}" trong hệ thống.`);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/60 pb-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-600 dark:text-rose-400">
            <TicketPercent className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                Kho Voucher
              </h1>
              <Badge
                variant="secondary"
                className="rounded-full bg-rose-500/10 text-xs font-semibold text-rose-600 dark:text-rose-400 tabular-nums"
              >
                {activeCount} khả dụng
              </Badge>
            </div>
            <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
              Danh sách mã giảm giá hiện có trên FastE — sao chép hoặc dùng ngay
              tại giỏ hàng
            </p>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isFetching}
          onClick={() => void refetch()}
          className="rounded-xl border-border/70"
        >
          <RefreshCw
            className={cn('mr-1.5 h-3.5 w-3.5', isFetching && 'animate-spin')}
          />
          Làm mới
        </Button>
      </div>

      {/* Search / Code Lookup Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-muted/30 p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Nhập hoặc tìm mã voucher (VD: SALE10, FREESHIP)..."
            value={searchCode}
            onChange={(e) => setSearchCode(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleFindCode();
            }}
            className="h-10 rounded-xl border-border/70 bg-background pl-9 text-sm"
          />
        </div>
        <Button
          type="button"
          onClick={handleFindCode}
          className="h-10 rounded-xl bg-rose-600 px-5 font-semibold text-white hover:bg-rose-700"
        >
          Kiểm tra mã
        </Button>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {FILTER_TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'shrink-0 rounded-full px-4 py-1.5 text-xs font-medium transition-colors sm:text-sm',
                isActive
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'border border-border/70 bg-card text-muted-foreground hover:bg-muted hover:text-foreground',
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="flex overflow-hidden rounded-2xl border border-border/70 bg-card"
            >
              <Skeleton className="h-36 w-28 shrink-0 rounded-none sm:w-32" />
              <div className="flex-1 space-y-3 p-4">
                <div className="flex justify-between">
                  <Skeleton className="h-5 w-24" />
                  <Skeleton className="h-5 w-20 rounded-full" />
                </div>
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-3.5 w-52" />
                <div className="flex justify-between pt-2">
                  <Skeleton className="h-4 w-28" />
                  <Skeleton className="h-8 w-24 rounded-lg" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border/80 bg-card px-6 py-14 text-center">
          <AlertCircle className="mb-3 h-10 w-10 text-destructive/80" />
          <h3 className="text-base font-semibold text-foreground">
            Không thể tải danh sách mã giảm giá
          </h3>
          <p className="mt-1 max-w-md text-xs text-muted-foreground">
            Có thể phiên đăng nhập đã hết hạn hoặc tài khoản chưa được cấp quyền
            truy cập endpoint <code className="font-mono">GET /coupon</code>.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-4 rounded-xl"
            onClick={() => void refetch()}
          >
            Thử lại
          </Button>
        </div>
      ) : filteredCoupons.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border/80 bg-card px-6 py-16 text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
            <TicketPercent className="h-7 w-7" />
          </div>
          <h3 className="text-base font-semibold text-foreground">
            Chưa có mã giảm giá phù hợp
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">
            {searchCode
              ? `Không tìm thấy mã khớp với "${searchCode}".`
              : 'Hiện chưa có voucher nào trong mục này.'}
          </p>
          {(searchCode || activeTab !== 'all') && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-4 rounded-xl"
              onClick={() => {
                setSearchCode('');
                setActiveTab('all');
              }}
            >
              Xem tất cả voucher
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredCoupons.map((coupon) => (
            <VoucherCard key={coupon.id} coupon={coupon} />
          ))}
        </div>
      )}
    </div>
  );
}
