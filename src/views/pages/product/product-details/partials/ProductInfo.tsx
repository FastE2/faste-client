'use client';

import { memo } from 'react';
import { Rating, RatingButton } from '@/components/ui/shadcn-io/rating';
import { Badge } from '@/components/ui/badge';
import { formatCurrencyWithExchange } from '@/utils';
import { useTranslation } from 'react-i18next';
import { Eye, ShoppingBag, ShieldCheck, Award } from 'lucide-react';

type Props = {
  product: any;
  matchedSku: any;
  totalSold: number;
  totalViews?: number;
};

function formatCompactNumber(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}k`;
  return value.toLocaleString();
}

export const ProductInfo = memo(
  ({ product, matchedSku, totalSold, totalViews }: Props) => {
    const { i18n, t } = useTranslation();
    const lang = i18n.language as 'vi' | 'en' | 'cn' | 'kr';

    const skus = product.skus ?? [];
    const skuPrices = skus
      .map((s: any) => Number(s.price))
      .filter((p: number) => !Number.isNaN(p) && p > 0);
    const minPrice = skuPrices.length > 0 ? Math.min(...skuPrices) : product.basePrice;
    const maxPrice = skuPrices.length > 0 ? Math.max(...skuPrices) : product.basePrice;

    const showRange = !matchedSku && minPrice !== maxPrice;
    const displayPrice = matchedSku?.price ?? product.basePrice;
    const viewsCount = totalViews ?? product.totalViews ?? product.viewCount ?? 0;
    const soldCount = product.sold ?? totalSold;
    const ratingVal = Number(product.rating ?? 0);

    const totalStock = matchedSku
      ? Number(matchedSku.quantity ?? matchedSku.stock ?? 0)
      : skus.reduce(
          (sum: number, s: any) => sum + Number(s.quantity ?? s.stock ?? 0),
          0,
        );

    return (
      <div className="space-y-4">
        {/* Top Badges */}
        <div className="flex flex-wrap items-center gap-2">
          {product.brand?.name && (
            <Badge variant="secondary" className="gap-1 font-medium">
              <Award className="h-3.5 w-3.5 text-primary" />
              {product.brand.name}
            </Badge>
          )}
          <Badge
            variant="outline"
            className="gap-1 border-emerald-200 bg-emerald-50/70 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-400"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Chính hãng
          </Badge>
          {matchedSku?.skuCode && (
            <span className="ml-auto text-xs font-mono text-muted-foreground">
              SKU: {matchedSku.skuCode}
            </span>
          )}
        </div>

        {/* Title */}
        <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground leading-snug">
          {product.name}
        </h1>

        {/* Rating, Reviews, Sold, Views */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-foreground tabular-nums">
              {ratingVal > 0 ? ratingVal.toFixed(1) : '0.0'}
            </span>
            <Rating defaultValue={ratingVal} readOnly className="gap-x-0.5">
              {Array.from({ length: 5 }).map((_, index) => (
                <RatingButton
                  className="text-amber-400"
                  key={index}
                  size={14}
                />
              ))}
            </Rating>
          </div>

          <span className="h-4 w-px bg-border" aria-hidden="true" />

          <span>
            <b className="font-medium text-foreground tabular-nums">
              {product.ratingCount ?? 0}
            </b>{' '}
            {t('product.reviews')}
          </span>

          <span className="h-4 w-px bg-border" aria-hidden="true" />

          <span className="inline-flex items-center gap-1">
            <ShoppingBag className="h-3.5 w-3.5" />
            {t('product.sold')}:{' '}
            <b className="font-medium text-foreground tabular-nums">
              {formatCompactNumber(soldCount)}
            </b>
          </span>

          <span className="h-4 w-px bg-border" aria-hidden="true" />

          <span className="inline-flex items-center gap-1">
            <Eye className="h-3.5 w-3.5" />
            <b className="font-medium text-foreground tabular-nums">
              {formatCompactNumber(viewsCount)}
            </b>{' '}
            {t('product.views', 'lượt xem')}
          </span>
        </div>

        {/* Price Box */}
        <div className="rounded-xl border border-border/70 bg-muted/40 px-4 py-3.5 flex flex-wrap items-baseline justify-between gap-3">
          <div className="flex flex-wrap items-baseline gap-2">
            <p className="text-2xl sm:text-3xl font-bold tracking-tight text-rose-600 dark:text-rose-500 tabular-nums">
              {showRange
                ? `${formatCurrencyWithExchange(minPrice, { language: lang })} – ${formatCurrencyWithExchange(maxPrice, { language: lang })}`
                : formatCurrencyWithExchange(displayPrice, { language: lang })}
            </p>
          </div>
          <Badge
            variant={totalStock > 0 ? 'secondary' : 'destructive'}
            className={
              totalStock > 0
                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                : undefined
            }
          >
            {totalStock > 0 ? `Còn hàng (${totalStock})` : 'Hết hàng'}
          </Badge>
        </div>
      </div>
    );
  },
);

ProductInfo.displayName = 'ProductInfo';
