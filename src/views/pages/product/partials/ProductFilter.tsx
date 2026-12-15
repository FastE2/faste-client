'use client';

import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import {
  ChevronDown,
  ChevronUp,
  RotateCcw,
  SlidersHorizontal,
  Star,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { getAllCategories } from '@/services/category.service';

export interface ProductFilterValues {
  keyword: string;
  categoryIds: string;
  minPrice: string;
  maxPrice: string;
  rating: string;
  location: string;
  shipping: string;
}

type CategoryItem = {
  id: number | string;
  name: string;
};

type Props = {
  updateFilter: (key: string, value: string) => void;
  updateMultipleFilters: (updates: Record<string, string>) => void;
  clearFilters: () => void;
  activeFilterCount: number;
  closeSheet?: () => void;
};

const PRICE_PRESETS = [
  { label: 'Dưới 500k', min: '', max: '500000' },
  { label: '500k - 2tr', min: '500000', max: '2000000' },
  { label: '2tr - 10tr', min: '2000000', max: '10000000' },
  { label: 'Trên 10tr', min: '10000000', max: '' },
];

const LOCATIONS = ['Hà Nội', 'Hồ Chí Minh', 'Đà Nẵng', 'Cần Thơ'];
const SHIPPING_OPTIONS = ['Hỏa tốc', 'Nhanh', 'Tiết kiệm'];

export const ProductFilter = ({
  updateFilter,
  updateMultipleFilters,
  clearFilters,
  activeFilterCount,
  closeSheet,
}: Props) => {
  const { t } = useTranslation();
  const searchParams = useSearchParams();

  const urlMinPrice = searchParams.get('minPrice') || '';
  const urlMaxPrice = searchParams.get('maxPrice') || '';
  const urlRating = searchParams.get('rating') || '';
  const urlCategoryIds = searchParams.get('categoryIds') || '';
  const urlLocation = searchParams.get('location') || '';
  const urlShipping = searchParams.get('shipping') || '';

  const [minPriceInput, setMinPriceInput] = useState(urlMinPrice);
  const [maxPriceInput, setMaxPriceInput] = useState(urlMaxPrice);
  const [showAllCategories, setShowAllCategories] = useState(false);

  useEffect(() => {
    setMinPriceInput(urlMinPrice);
    setMaxPriceInput(urlMaxPrice);
  }, [urlMinPrice, urlMaxPrice]);

  const { data: categoryResponse, isLoading: loadingCategories } = useQuery({
    queryKey: ['categories', 'product-filter'],
    queryFn: () => getAllCategories(),
    staleTime: 5 * 60_000,
    retry: false,
  });

  const categories = useMemo<CategoryItem[]>(() => {
    const raw = categoryResponse?.data?.data ?? categoryResponse?.data ?? [];
    if (!Array.isArray(raw)) return [];
    return raw
      .filter((item: CategoryItem) => item && item.id && item.name)
      .map((item: CategoryItem) => ({ id: item.id, name: item.name }));
  }, [categoryResponse]);

  const selectedCategorySet = useMemo(
    () =>
      new Set(
        urlCategoryIds
          .split(',')
          .map((id) => id.trim())
          .filter(Boolean),
      ),
    [urlCategoryIds],
  );

  const selectedLocations = useMemo(
    () =>
      new Set(
        urlLocation
          .split(',')
          .map((v) => v.trim())
          .filter(Boolean),
      ),
    [urlLocation],
  );

  const selectedShipping = useMemo(
    () =>
      new Set(
        urlShipping
          .split(',')
          .map((v) => v.trim())
          .filter(Boolean),
      ),
    [urlShipping],
  );

  const toggleCommaFilter = (key: string, currentSet: Set<string>, value: string) => {
    const next = new Set(currentSet);
    if (next.has(value)) next.delete(value);
    else next.add(value);
    updateFilter(key, Array.from(next).join(','));
  };

  const handleApplyPrice = () => {
    const min = minPriceInput.trim();
    const max = maxPriceInput.trim();
    updateMultipleFilters({
      minPrice: min,
      maxPrice: max,
      page: '1',
    });
    closeSheet?.();
  };

  const visibleCategories = showAllCategories
    ? categories
    : categories.slice(0, 6);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border/60 pb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400">
            <SlidersHorizontal className="h-4 w-4" />
          </div>
          <h2 className="text-sm font-bold text-foreground">
            {t('search.filterTitle')}
          </h2>
          {activeFilterCount > 0 && (
            <Badge
              variant="secondary"
              className="rounded-full bg-rose-500/10 px-2 py-0 text-[11px] font-semibold text-rose-600 dark:text-rose-400 tabular-nums"
            >
              {activeFilterCount}
            </Badge>
          )}
        </div>

        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={() => {
              clearFilters();
              closeSheet?.();
            }}
            className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-rose-600 hover:underline dark:text-rose-400"
          >
            <RotateCcw className="h-3 w-3" />
            Đặt lại
          </button>
        )}
      </div>

      {/* Price Range */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          {t('search.priceRange')}
        </h3>

        {/* Quick Price Presets */}
        <div className="grid grid-cols-2 gap-1.5">
          {PRICE_PRESETS.map((preset) => {
            const isSelected =
              urlMinPrice === preset.min && urlMaxPrice === preset.max;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  updateMultipleFilters({
                    minPrice: isSelected ? '' : preset.min,
                    maxPrice: isSelected ? '' : preset.max,
                    page: '1',
                  });
                  closeSheet?.();
                }}
                className={cn(
                  'cursor-pointer rounded-xl border px-2.5 py-1.5 text-xs font-medium transition-colors',
                  isSelected
                    ? 'border-rose-500 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                    : 'border-border/70 bg-muted/30 text-foreground hover:border-rose-500/40 hover:bg-muted/60',
                )}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <Input
            type="number"
            min={0}
            value={minPriceInput}
            onChange={(e) => setMinPriceInput(e.target.value)}
            placeholder={t('search.priceFrom')}
            className="h-9 rounded-xl border-border/70 bg-background text-center text-xs tabular-nums"
          />
          <span className="h-px w-3 shrink-0 bg-border" />
          <Input
            type="number"
            min={0}
            value={maxPriceInput}
            onChange={(e) => setMaxPriceInput(e.target.value)}
            placeholder={t('search.priceTo')}
            className="h-9 rounded-xl border-border/70 bg-background text-center text-xs tabular-nums"
          />
        </div>

        <Button
          type="button"
          size="sm"
          className="h-9 w-full rounded-xl bg-rose-600 font-semibold text-white hover:bg-rose-700"
          onClick={handleApplyPrice}
        >
          {t('search.apply')}
        </Button>
      </div>

      <Separator className="bg-border/60" />

      {/* Category */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          {t('search.category')}
        </h3>

        {loadingCategories ? (
          <div className="space-y-2">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-5 w-full rounded-md" />
            ))}
          </div>
        ) : visibleCategories.length > 0 ? (
          <>
            <div className="space-y-2">
              {visibleCategories.map((cat) => {
                const idStr = String(cat.id);
                const checked = selectedCategorySet.has(idStr);
                return (
                  <div key={idStr} className="flex items-center gap-2.5">
                    <Checkbox
                      id={`cat-${idStr}`}
                      checked={checked}
                      onCheckedChange={() =>
                        toggleCommaFilter('categoryIds', selectedCategorySet, idStr)
                      }
                    />
                    <Label
                      htmlFor={`cat-${idStr}`}
                      className={cn(
                        'cursor-pointer text-xs font-normal leading-snug transition-colors sm:text-sm',
                        checked
                          ? 'font-medium text-rose-600 dark:text-rose-400'
                          : 'text-foreground/85 hover:text-foreground',
                      )}
                    >
                      {cat.name}
                    </Label>
                  </div>
                );
              })}
            </div>
            {categories.length > 6 && (
              <button
                type="button"
                onClick={() => setShowAllCategories((prev) => !prev)}
                className="inline-flex cursor-pointer items-center gap-1 pt-1 text-xs font-medium text-muted-foreground hover:text-foreground"
              >
                {showAllCategories ? (
                  <>
                    Thu gọn <ChevronUp className="h-3.5 w-3.5" />
                  </>
                ) : (
                  <>
                    Xem thêm ({categories.length - 6}){' '}
                    <ChevronDown className="h-3.5 w-3.5" />
                  </>
                )}
              </button>
            )}
          </>
        ) : (
          <p className="text-xs text-muted-foreground">Không có danh mục</p>
        )}
      </div>

      <Separator className="bg-border/60" />

      {/* Rating */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          {t('search.rating')}
        </h3>
        <div className="space-y-1">
          {[5, 4, 3, 2, 1].map((stars) => {
            const isSelected = urlRating === String(stars);
            return (
              <button
                key={stars}
                type="button"
                onClick={() => {
                  updateFilter('rating', isSelected ? '' : String(stars));
                  closeSheet?.();
                }}
                className={cn(
                  'flex w-full cursor-pointer items-center gap-2 rounded-xl border px-2.5 py-1.5 text-left transition-colors',
                  isSelected
                    ? 'border-rose-500/50 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                    : 'border-transparent hover:bg-muted/60',
                )}
              >
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      className={cn(
                        'h-3.5 w-3.5',
                        idx < stars
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-muted-foreground/30',
                      )}
                    />
                  ))}
                </div>
                <span className="text-xs text-muted-foreground">
                  {stars === 5 ? '5 sao' : `${stars} ${t('search.ratingAbove')}`}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <Separator className="bg-border/60" />

      {/* Location */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          {t('search.location')}
        </h3>
        <div className="space-y-2">
          {LOCATIONS.map((loc) => {
            const checked = selectedLocations.has(loc);
            return (
              <div key={loc} className="flex items-center gap-2.5">
                <Checkbox
                  id={`loc-${loc}`}
                  checked={checked}
                  onCheckedChange={() =>
                    toggleCommaFilter('location', selectedLocations, loc)
                  }
                />
                <Label
                  htmlFor={`loc-${loc}`}
                  className="cursor-pointer text-xs font-normal text-foreground/85 sm:text-sm"
                >
                  {loc}
                </Label>
              </div>
            );
          })}
        </div>
      </div>

      <Separator className="bg-border/60" />

      {/* Shipping */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          {t('search.shipping')}
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {SHIPPING_OPTIONS.map((ship) => {
            const checked = selectedShipping.has(ship);
            return (
              <button
                key={ship}
                type="button"
                onClick={() =>
                  toggleCommaFilter('shipping', selectedShipping, ship)
                }
                className={cn(
                  'cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                  checked
                    ? 'border-rose-500 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                    : 'border-border/70 bg-muted/30 text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
              >
                {ship}
              </button>
            );
          })}
        </div>
      </div>

      {/* Clear All */}
      <Button
        type="button"
        variant="outline"
        className="h-9 w-full rounded-xl border-rose-500/30 text-xs font-semibold text-rose-600 hover:bg-rose-500/10 hover:text-rose-700 dark:text-rose-400"
        onClick={() => {
          clearFilters();
          closeSheet?.();
        }}
      >
        <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
        {t('search.clearAll')}
      </Button>
    </div>
  );
};
