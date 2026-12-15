'use client';

import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import {
  ChevronLeft,
  ChevronRight,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';

import CartProduct from '@/components/CardProduct';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';
import CartProductSkeleton from '@/components/skeleton/CartProductSkeleton';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { getSearchProduct } from '@/services/search.service';
import { useSearchStore } from '@/stores/useSearchStore';
import { TParamsSearch } from '@/types/params';
import ProductNotFound from './ProductNotFound';
import { ProductFilter } from './partials/ProductFilter';

type TSearchProducts = {
  total: number;
  page: number;
  limit: number;
  products: any[];
};

const SORT_OPTIONS: Array<{
  value: 'popular' | 'new' | 'bestseller';
  labelKey: string;
}> = [
  { value: 'popular', labelKey: 'search.popular' },
  { value: 'new', labelKey: 'search.newest' },
  { value: 'bestseller', labelKey: 'search.bestseller' },
];

export const ProductListPage = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { searchText, setSearchText } = useSearchStore();

  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [searchProducts, setSearchProducts] = useState<TSearchProducts>({
    total: 0,
    page: 1,
    limit: 20,
    products: [],
  });
  const [loading, setLoading] = useState(true);

  const filters = useMemo(
    () => ({
      keyword: searchParams.get('keyword') || '',
      order: searchParams.get('order') || '',
      orderBy: searchParams.get('orderBy') || '',
      rating: searchParams.get('rating') || '',
      categoryIds: searchParams.get('categoryIds') || '',
      minPrice: searchParams.get('minPrice') || '',
      maxPrice: searchParams.get('maxPrice') || '',
      location: searchParams.get('location') || '',
      shipping: searchParams.get('shipping') || '',
      page: Number(searchParams.get('page') || '1'),
      limit: Number(searchParams.get('limit') || '20'),
    }),
    [searchParams],
  );

  const updateFilter = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) params.set(key, value);
      else params.delete(key);
      if (key !== 'page') params.delete('page');
      const query = params.toString();
      router.replace(query ? `?${query}` : '?');
    },
    [router, searchParams],
  );

  const updateMultipleFilters = useCallback(
    (updates: Record<string, string>) => {
      const params = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([key, value]) => {
        if (value) params.set(key, value);
        else params.delete(key);
      });
      const query = params.toString();
      router.replace(query ? `?${query}` : '?');
    },
    [router, searchParams],
  );

  const clearFilters = useCallback(() => {
    const params = new URLSearchParams();
    if (filters.keyword) params.set('keyword', filters.keyword);
    const query = params.toString();
    router.replace(query ? `?${query}` : '?');
  }, [filters.keyword, router]);

  const activeChips = useMemo(() => {
    const chips: Array<{ key: string; label: string; onRemove: () => void }> =
      [];

    if (filters.minPrice || filters.maxPrice) {
      const minText = filters.minPrice
        ? `${Number(filters.minPrice).toLocaleString('vi-VN')}₫`
        : '0₫';
      const maxText = filters.maxPrice
        ? `${Number(filters.maxPrice).toLocaleString('vi-VN')}₫`
        : '∞';
      chips.push({
        key: 'price',
        label: `Giá: ${minText} - ${maxText}`,
        onRemove: () => updateMultipleFilters({ minPrice: '', maxPrice: '' }),
      });
    }

    if (filters.categoryIds) {
      const count = filters.categoryIds.split(',').filter(Boolean).length;
      chips.push({
        key: 'categoryIds',
        label: `Danh mục (${count})`,
        onRemove: () => updateFilter('categoryIds', ''),
      });
    }

    if (filters.rating) {
      chips.push({
        key: 'rating',
        label: `Từ ${filters.rating} sao`,
        onRemove: () => updateFilter('rating', ''),
      });
    }

    if (filters.location) {
      chips.push({
        key: 'location',
        label: `Nơi bán: ${filters.location}`,
        onRemove: () => updateFilter('location', ''),
      });
    }

    if (filters.shipping) {
      chips.push({
        key: 'shipping',
        label: `Vận chuyển: ${filters.shipping}`,
        onRemove: () => updateFilter('shipping', ''),
      });
    }

    return chips;
  }, [filters, updateFilter, updateMultipleFilters]);

  useEffect(() => {
    let active = true;
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params: TParamsSearch = {
          keyword: filters.keyword || undefined,
          order:
            filters.order === 'asc' || filters.order === 'desc'
              ? filters.order
              : undefined,
          orderBy:
            filters.orderBy === 'popular' ||
            filters.orderBy === 'new' ||
            filters.orderBy === 'bestseller'
              ? filters.orderBy
              : undefined,
          rating: filters.rating ? Number(filters.rating) : undefined,
          minPrice: filters.minPrice ? Number(filters.minPrice) : undefined,
          maxPrice: filters.maxPrice ? Number(filters.maxPrice) : undefined,
          categoryIds: filters.categoryIds || undefined,
          page: filters.page,
          limit: filters.limit,
        };

        const res = await getSearchProduct(params);
        if (!active) return;
        const payload = res?.data ?? {};
        setSearchProducts({
          total: Number(payload.total ?? payload.products?.length ?? 0),
          page: Number(payload.page ?? filters.page),
          limit: Number(payload.limit ?? filters.limit),
          products: Array.isArray(payload.products) ? payload.products : [],
        });
      } catch {
        if (!active) return;
        setSearchProducts({
          total: 0,
          page: filters.page,
          limit: filters.limit,
          products: [],
        });
      } finally {
        if (active) setLoading(false);
      }
    };

    void fetchProducts();
    return () => {
      active = false;
    };
  }, [filters]);

  useEffect(() => {
    const urlKeyword = searchParams.get('keyword') || '';
    if (urlKeyword !== searchText) {
      setSearchText(urlKeyword);
    }
  }, [searchParams, searchText, setSearchText]);

  const totalPages = Math.max(
    1,
    Math.ceil((searchProducts.total || 0) / (filters.limit || 20)),
  );

  return (
    <Suspense fallback={<LoadingSpinner />}>
      <div className="min-h-[calc(100vh-140px)] bg-muted/25">
        <div className="mx-auto max-w-7xl px-4 py-6 pb-16 sm:px-6">
          <div className="flex flex-col items-start gap-6 lg:flex-row">
            {/* DESKTOP FILTER SIDEBAR */}
            <aside className="sticky top-24 hidden w-[272px] shrink-0 rounded-2xl border border-border/70 bg-card p-4 shadow-xs lg:block">
              <ProductFilter
                updateFilter={updateFilter}
                updateMultipleFilters={updateMultipleFilters}
                clearFilters={clearFilters}
                activeFilterCount={activeChips.length}
              />
            </aside>

            {/* MAIN CONTENT AREA */}
            <main className="min-w-0 flex-1 space-y-4">
              {/* Search Result Summary Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/70 bg-card px-4 py-3.5 shadow-xs">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400">
                    <Search className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <h1 className="truncate text-sm font-semibold text-foreground sm:text-base">
                      {filters.keyword ? (
                        <>
                          {t('search.searchResults')}{' '}
                          <span className="font-bold text-rose-600 dark:text-rose-400">
                            &ldquo;{filters.keyword}&rdquo;
                          </span>
                        </>
                      ) : (
                        'Tất cả sản phẩm'
                      )}
                    </h1>
                    <p className="text-xs text-muted-foreground tabular-nums">
                      {loading
                        ? 'Đang tìm kiếm sản phẩm...'
                        : `Tìm thấy ${searchProducts.total.toLocaleString('vi-VN')} sản phẩm`}
                    </p>
                  </div>
                </div>

                {/* Mobile Filter Sheet Trigger */}
                <Sheet open={mobileFilterOpen} onOpenChange={setMobileFilterOpen}>
                  <SheetTrigger asChild>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-9 rounded-xl border-border/70 px-3.5 lg:hidden"
                    >
                      <SlidersHorizontal className="mr-1.5 h-4 w-4" />
                      {t('search.filterTitle')}
                      {activeChips.length > 0 && (
                        <Badge
                          variant="secondary"
                          className="ml-1.5 rounded-full bg-rose-500/15 px-1.5 py-0 text-[10px] font-bold text-rose-600 dark:text-rose-400"
                        >
                          {activeChips.length}
                        </Badge>
                      )}
                    </Button>
                  </SheetTrigger>
                  <SheetContent
                    side="left"
                    className="w-[310px] overflow-y-auto px-4 py-6"
                  >
                    <SheetHeader className="mb-4 text-left">
                      <SheetTitle>{t('search.filterTitle')}</SheetTitle>
                    </SheetHeader>
                    <ProductFilter
                      updateFilter={updateFilter}
                      updateMultipleFilters={updateMultipleFilters}
                      clearFilters={clearFilters}
                      activeFilterCount={activeChips.length}
                      closeSheet={() => setMobileFilterOpen(false)}
                    />
                  </SheetContent>
                </Sheet>
              </div>

              {/* Sort Bar */}
              <div className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-card px-4 py-3 shadow-xs sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="mr-1 text-xs font-semibold text-muted-foreground sm:text-sm">
                    {t('search.sortBy')}:
                  </span>
                  {SORT_OPTIONS.map((btn) => {
                    const isActive = filters.orderBy === btn.value;
                    return (
                      <button
                        key={btn.value}
                        type="button"
                        onClick={() =>
                          updateFilter('orderBy', isActive ? '' : btn.value)
                        }
                        className={cn(
                          'cursor-pointer whitespace-nowrap rounded-xl px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-sm',
                          isActive
                            ? 'bg-rose-600 text-white shadow-xs'
                            : 'border border-border/70 bg-muted/40 text-foreground hover:bg-muted',
                        )}
                      >
                        {t(btn.labelKey)}
                      </button>
                    );
                  })}
                </div>

                <Select
                  value={filters.order || undefined}
                  onValueChange={(v) => updateFilter('order', v)}
                >
                  <SelectTrigger className="h-9 w-full rounded-xl border-border/70 bg-background text-xs sm:w-[190px] sm:text-sm">
                    <SelectValue placeholder={t('search.price')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="asc">{t('search.priceAsc')}</SelectItem>
                      <SelectItem value="desc">
                        {t('search.priceDesc')}
                      </SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>

              {/* Active Filter Chips */}
              {activeChips.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium text-muted-foreground">
                    Đang lọc:
                  </span>
                  {activeChips.map((chip) => (
                    <span
                      key={chip.key}
                      className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/10 px-3 py-1 text-xs font-medium text-rose-700 dark:text-rose-300"
                    >
                      {chip.label}
                      <button
                        type="button"
                        onClick={chip.onRemove}
                        aria-label={`Bỏ lọc ${chip.label}`}
                        className="cursor-pointer rounded-full p-0.5 hover:bg-rose-500/20"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="cursor-pointer text-xs font-medium text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
                  >
                    Xóa tất cả
                  </button>
                </div>
              )}

              {/* PRODUCT GRID */}
              <div className="relative grid min-h-[420px] grid-cols-2 items-stretch gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4">
                {loading ? (
                  Array.from({ length: 12 }).map((_, i) => (
                    <CartProductSkeleton key={i} />
                  ))
                ) : searchProducts.products.length > 0 ? (
                  searchProducts.products.map((product, index) => (
                    <CartProduct
                      key={product.id ?? product.slugId ?? index}
                      data={product}
                    />
                  ))
                ) : (
                  <div className="col-span-full flex flex-col items-center justify-center rounded-2xl border border-dashed border-border/80 bg-card py-16">
                    <ProductNotFound />
                  </div>
                )}
              </div>

              {/* Pagination */}
              {!loading && totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={filters.page <= 1}
                    onClick={() =>
                      updateFilter('page', String(Math.max(1, filters.page - 1)))
                    }
                    className="h-9 rounded-xl border-border/70"
                  >
                    <ChevronLeft className="mr-1 h-4 w-4" />
                    Trước
                  </Button>
                  <span className="px-3 text-xs font-medium text-muted-foreground tabular-nums sm:text-sm">
                    Trang <b className="text-foreground">{filters.page}</b> /{' '}
                    {totalPages}
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={filters.page >= totalPages}
                    onClick={() =>
                      updateFilter(
                        'page',
                        String(Math.min(totalPages, filters.page + 1)),
                      )
                    }
                    className="h-9 rounded-xl border-border/70"
                  >
                    Sau
                    <ChevronRight className="ml-1 h-4 w-4" />
                  </Button>
                </div>
              )}
            </main>
          </div>
        </div>
      </div>
    </Suspense>
  );
};
