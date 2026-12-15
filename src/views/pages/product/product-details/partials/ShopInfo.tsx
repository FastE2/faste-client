'use client';

import { memo } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  MessageCircle,
  Store,
  Star,
  Package,
  Clock,
  Users,
  BadgeCheck,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';

type Props = {
  shop: any;
};

export const ShopInfo = memo(({ shop }: Props) => {
  const router = useRouter();
  const { t } = useTranslation();

  const ratingStar =
    shop.ratingStar != null ? `${Number(shop.ratingStar).toFixed(1)} / 5.0` : '5.0 / 5.0';
  const itemCount =
    shop.itemCount != null ? Number(shop.itemCount).toLocaleString() : '—';
  const responseRate =
    shop.responseRate != null ? `${shop.responseRate}%` : '99%';
  const followerCount =
    shop.followerCount != null ? Number(shop.followerCount).toLocaleString() : '0';

  return (
    <section className="rounded-2xl border border-border/70 bg-card p-5 shadow-xs">
      <div className="flex flex-col lg:flex-row lg:items-center gap-5">
        {/* Shop Identity */}
        <div className="flex items-center gap-4 lg:min-w-[320px]">
          <div className="relative h-16 w-16 md:h-20 md:w-20 rounded-full overflow-hidden border-2 border-border shrink-0 bg-muted">
            <Image
              src={shop.logo || '/placeholder.png'}
              alt={shop.name}
              fill
              loading="lazy"
              sizes="80px"
              className="object-cover"
            />
          </div>

          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex items-center gap-1.5">
              <h2 className="font-semibold text-base md:text-lg truncate">
                {shop.name}
              </h2>
              <BadgeCheck className="h-4 w-4 text-blue-500 shrink-0" />
            </div>
            <div className="flex items-center gap-2">
              <Badge
                variant="secondary"
                className="text-[11px] bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
              >
                <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-emerald-500 inline-block" />
                Đang hoạt động
              </Badge>
            </div>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 text-xs"
              >
                <MessageCircle className="w-3.5 h-3.5 mr-1.5" />
                {t('shop.chatNow')}
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={() => router.push(`/shop/${shop.slug}`)}
                className="h-8 text-xs"
              >
                <Store className="w-3.5 h-3.5 mr-1.5" />
                {t('shop.viewShop')}
              </Button>
            </div>
          </div>
        </div>

        <div className="hidden lg:block h-16 w-px bg-border" />
        <div className="lg:hidden h-px w-full bg-border" />

        {/* Shop Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 flex-1">
          <div className="rounded-xl bg-muted/40 px-3.5 py-2.5 space-y-0.5">
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <Star className="h-3.5 w-3.5 text-amber-500" />
              {t('product.rating')}
            </span>
            <p className="text-sm font-semibold text-foreground">{ratingStar}</p>
          </div>

          <div className="rounded-xl bg-muted/40 px-3.5 py-2.5 space-y-0.5">
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <Package className="h-3.5 w-3.5 text-primary" />
              {t('navigation.products')}
            </span>
            <p className="text-sm font-semibold text-foreground">{itemCount}</p>
          </div>

          <div className="rounded-xl bg-muted/40 px-3.5 py-2.5 space-y-0.5">
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-emerald-600" />
              Phản hồi chat
            </span>
            <p className="text-sm font-semibold text-foreground">
              {responseRate}
            </p>
          </div>

          <div className="rounded-xl bg-muted/40 px-3.5 py-2.5 space-y-0.5">
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <Users className="h-3.5 w-3.5 text-rose-500" />
              {t('shop.follow')}
            </span>
            <p className="text-sm font-semibold text-foreground">
              {followerCount}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
});

ShopInfo.displayName = 'ShopInfo';
