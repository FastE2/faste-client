'use client';

import { memo } from 'react';
import dayjs from 'dayjs';
import {
  BadgeCheck,
  Calendar,
  Clock,
  MessageSquare,
  Package,
  ShieldCheck,
  Star,
  Store,
  Users,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface TProps {
  shop: any;
}

const BUSINESS_TYPE_LABELS: Record<string, string> = {
  INDIVIDUAL: 'Cá nhân',
  BUSINESS_HOUSEHOLD: 'Hộ kinh doanh',
  COMPANY: 'Doanh nghiệp',
};

const ShopInfo = memo(function ShopInfo({ shop }: TProps) {
  const yearJoined = shop.createdAt
    ? dayjs(shop.createdAt).format('DD/MM/YYYY')
    : shop.yearJoined || '—';
  const itemCount = shop.itemCount ?? shop.products ?? 0;
  const followerCount = shop.followerCount ?? shop.followers ?? 0;
  const responseRate = shop.responseRate ?? 99;
  const responseTime =
    typeof shop.responseTime === 'number' && shop.responseTime > 0
      ? `${shop.responseTime} phút`
      : 'Trong vài giờ';
  const ratingStar = Number(shop.ratingStar ?? 5).toFixed(1);
  const cancelRate = shop.cancelRate ?? 0;
  const returnRate = shop.returnRate ?? 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Left: Quality Metrics */}
      <div className="lg:col-span-4 space-y-4">
        <Card className="rounded-2xl border-border/70 shadow-xs">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              Chỉ số uy tín gian hàng
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 pt-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-emerald-500/10 p-3.5">
                <p className="text-xs text-muted-foreground">Tỉ lệ hủy đơn</p>
                <p className="mt-1 text-2xl font-bold text-emerald-600 tabular-nums">
                  {cancelRate}%
                </p>
              </div>
              <div className="rounded-xl bg-emerald-500/10 p-3.5">
                <p className="text-xs text-muted-foreground">Tỉ lệ đổi trả</p>
                <p className="mt-1 text-2xl font-bold text-emerald-600 tabular-nums">
                  {returnRate}%
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-muted/40 p-3.5 flex items-center justify-between">
              <span className="text-xs text-muted-foreground flex items-center gap-1.5">
                <MessageSquare className="h-3.5 w-3.5 text-primary" />
                Tỉ lệ phản hồi chat
              </span>
              <span className="text-sm font-bold text-foreground">
                {responseRate}%
              </span>
            </div>

            <div className="rounded-xl bg-muted/40 p-3.5 flex items-center justify-between">
              <span className="text-xs text-muted-foreground flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-blue-600" />
                Thời gian phản hồi
              </span>
              <span className="text-sm font-semibold text-foreground">
                {responseTime}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Right: Shop Profile */}
      <div className="lg:col-span-8">
        <Card className="rounded-2xl border-border/70 shadow-xs h-full">
          <CardHeader className="border-b border-border/60 pb-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <Store className="h-5 w-5 text-primary" />
                  <h2 className="text-xl font-bold text-foreground">
                    {shop.name}
                  </h2>
                  <BadgeCheck className="h-5 w-5 text-blue-500" />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {shop.businessType && (
                    <Badge variant="secondary" className="text-xs">
                      {BUSINESS_TYPE_LABELS[shop.businessType] ||
                        shop.businessType}
                    </Badge>
                  )}
                  <Badge
                    variant="outline"
                    className="text-xs border-emerald-200 text-emerald-700 bg-emerald-50/70 dark:bg-emerald-950/30 dark:text-emerald-400"
                  >
                    Gian hàng đã xác thực
                  </Badge>
                </div>
              </div>

              <div className="flex items-center gap-1.5 rounded-xl bg-amber-500/10 px-3 py-1.5 text-amber-600">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                <span className="text-sm font-bold tabular-nums">
                  {ratingStar} / 5.0
                </span>
              </div>
            </div>
          </CardHeader>

          <CardContent className="pt-5 space-y-5">
            <div className="space-y-1.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Giới thiệu cửa hàng
              </h3>
              <p className="text-sm leading-relaxed text-foreground/85">
                {shop.description ||
                  'Chào mừng bạn đến với gian hàng chính hãng trên FastE. Chúng tôi cam kết chất lượng sản phẩm và dịch vụ chăm sóc khách hàng tận tâm.'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-border/60">
              <div className="rounded-xl bg-muted/30 p-3.5 space-y-1">
                <span className="text-xs text-muted-foreground flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" />
                  Tham gia từ
                </span>
                <p className="text-sm font-semibold text-foreground">
                  {yearJoined}
                </p>
              </div>
              <div className="rounded-xl bg-muted/30 p-3.5 space-y-1">
                <span className="text-xs text-muted-foreground flex items-center gap-1.5">
                  <Package className="h-3.5 w-3.5" />
                  Sản phẩm
                </span>
                <p className="text-sm font-semibold text-foreground tabular-nums">
                  {Number(itemCount).toLocaleString()}
                </p>
              </div>
              <div className="rounded-xl bg-muted/30 p-3.5 space-y-1">
                <span className="text-xs text-muted-foreground flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5" />
                  Người theo dõi
                </span>
                <p className="text-sm font-semibold text-foreground tabular-nums">
                  {Number(followerCount).toLocaleString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
});

export default ShopInfo;
