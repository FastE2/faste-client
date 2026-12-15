'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Star } from 'lucide-react';
import { Card, CardContent } from './ui/card';
import { Skeleton } from './ui/skeleton';
import { formatCurrencyWithExchange } from '@/utils';

function formatSoldCount(count: number): string {
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M`;
  if (count >= 1_000) return `${(count / 1_000).toFixed(1)}k`;
  return String(count);
}

const CartProduct = (props: { data: any; className?: string }) => {
  const { data, className = '' } = props;
  const { i18n, t } = useTranslation();
  const [imgLoading, setImgLoading] = useState(true);
  const [imgError, setImgError] = useState(false);

  const lang = i18n.language as 'vi' | 'en' | 'cn' | 'kr';
  const displayPrice = Number(
    data?.skus?.length ? data.skus[0].price : (data?.basePrice ?? 0),
  );
  const virtualPrice = Number(data?.virtualPrice ?? 0);
  const hasDiscount = virtualPrice > displayPrice && displayPrice > 0;
  const discountPercent = hasDiscount
    ? Math.round(((virtualPrice - displayPrice) / virtualPrice) * 100)
    : 0;

  const totalSold =
    data?.sold != null
      ? Number(data.sold)
      : Array.isArray(data?.skus)
        ? data.skus.reduce(
            (sum: number, s: any) => sum + Number(s?.sold ?? 0),
            0,
          )
        : 0;

  const rating = Number(data?.rating ?? 0);
  const imageSrc =
    !imgError && data?.images?.[0] ? data.images[0] : '/nftt-1.webp';

  return (
    <Link
      href={`/product/${data.slugId}`}
      className="block h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xl"
    >
      <Card
        className={`group flex h-full flex-col rounded-xl border border-border/70 bg-card p-0 gap-0 overflow-hidden shadow-none transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md ${className}`}
      >
        <CardContent className="p-0 flex flex-1 flex-col">
          {/* Product Image */}
          <div className="relative aspect-square w-full overflow-hidden bg-muted/40">
            {imgLoading && (
              <Skeleton className="absolute inset-0 h-full w-full rounded-none" />
            )}
            <Image
              src={imageSrc}
              loading="lazy"
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 210px"
              alt={data.name || 'Product'}
              className={`object-cover object-center transition-all duration-300 group-hover:scale-105 ${
                imgLoading ? 'opacity-0' : 'opacity-100'
              }`}
              onLoad={() => setImgLoading(false)}
              onError={() => {
                setImgError(true);
                setImgLoading(false);
              }}
            />

            {hasDiscount && discountPercent > 0 && (
              <span className="absolute top-2 left-2 rounded-md bg-rose-600 px-1.5 py-0.5 text-[10px] font-semibold text-white shadow-xs">
                -{discountPercent}%
              </span>
            )}
          </div>

          {/* Card Body */}
          <div className="flex flex-1 flex-col justify-between gap-2 p-2.5 sm:p-3">
            <h3 className="line-clamp-2 min-h-[2.3rem] text-xs sm:text-[13px] font-medium leading-snug text-foreground group-hover:text-primary transition-colors">
              {data.name}
            </h3>

            <div className="space-y-1.5">
              {/* Price */}
              <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                <span className="text-sm sm:text-[15px] font-bold text-rose-600 dark:text-rose-500 tabular-nums">
                  {formatCurrencyWithExchange(displayPrice, { language: lang })}
                </span>
                {hasDiscount && (
                  <span className="text-[11px] text-muted-foreground line-through tabular-nums">
                    {formatCurrencyWithExchange(virtualPrice, {
                      language: lang,
                    })}
                  </span>
                )}
              </div>

              {/* Rating & Sold */}
              <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground pt-0.5 border-t border-border/50">
                <span className="inline-flex items-center gap-0.5">
                  <Star
                    className={`h-3 w-3 ${
                      rating > 0
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-muted-foreground/40'
                    }`}
                  />
                  <span className="font-medium text-foreground/80 tabular-nums">
                    {rating > 0 ? rating.toFixed(1) : '5.0'}
                  </span>
                </span>
                <span className="truncate tabular-nums">
                  {t('product.sold', 'Đã bán')} {formatSoldCount(totalSold)}
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
};

export default CartProduct;
