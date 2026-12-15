'use client';

import { useMemo, useState } from 'react';
import { keepPreviousData } from '@tanstack/react-query';
import { SlidersHorizontal, PackageOpen, LayoutGrid } from 'lucide-react';
import CartProduct from '@/components/CardProduct';
import CartProductSkeleton from '@/components/skeleton/CartProductSkeleton';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useGetAllProductPublicByShop } from '@/hooks/api/queries/useGetAllProductPublicByShop';

type SortMode = 'popular' | 'newest' | 'bestselling' | 'price_asc' | 'price_desc';

type TProps = {
  shopId: number;
  searchQuery?: string;
};

export const AllProducts = ({ shopId, searchQuery = '' }: TProps) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<SortMode>('popular');

  const { data: rawProducts, isLoading } = useGetAllProductPublicByShop(
    shopId,
    {
      select: (data) => data.data,
      staleTime: 1000 * 60 * 5,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      placeholderData: keepPreviousData,
    },
  );

  const products = useMemo(
    () => (Array.isArray(rawProducts) ? rawProducts : []),
    [rawProducts],
  );

  // Build real categories from this shop's products
  const categoryOptions = useMemo(() => {
    const map = new Map<string, { name: string; count: number }>();
    for (const p of products) {
      const cats = Array.isArray(p.categories) ? p.categories : [];
      for (const c of cats) {
        const catObj = c?.category ?? c;
        if (catObj?.id != null && catObj?.name) {
          const key = String(catObj.id);
          const existing = map.get(key);
          map.set(key, {
            name: catObj.name,
            count: (existing?.count ?? 0) + 1,
          });
        }
      }
    }
    return Array.from(map.entries());
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = products.filter((p: any) => {
      if (q && !String(p.name || '').toLowerCase().includes(q)) {
        return false;
      }
      if (selectedCategory !== 'ALL') {
        const cats = Array.isArray(p.categories) ? p.categories : [];
        const hasCat = cats.some(
          (c: any) => String(c?.category?.id ?? c?.id) === selectedCategory,
        );
        if (!hasCat) return false;
      }
      return true;
    });

    const getPrice = (p: any) =>
      Number(p?.skus?.[0]?.price ?? p?.basePrice ?? 0);
    const getSold = (p: any) =>
      Number(
        p?.sold ??
          p?.skus?.reduce(
            (sum: number, s: any) => sum + Number(s?.sold ?? 0),
            0,
          ) ??
          0,
      );

    return [...list].sort((a: any, b: any) => {
      switch (sortBy) {
        case 'newest':
          return (
            new Date(b.createdAt || 0).getTime() -
            new Date(a.createdAt || 0).getTime()
          );
        case 'bestselling':
          return getSold(b) - getSold(a);
        case 'price_asc':
          return getPrice(a) - getPrice(b);
        case 'price_desc':
          return getPrice(b) - getPrice(a);
        default:
          return 0;
      }
    });
  }, [products, searchQuery, selectedCategory, sortBy]);

  return (
    <div className="flex flex-col lg:grid lg:grid-cols-12 gap-5">
      {/* Categories Sidebar - Desktop */}
      <aside className="hidden lg:block lg:col-span-3 xl:col-span-2">
        <div className="rounded-2xl border border-border/70 bg-card p-3 sticky top-24 shadow-xs">
          <div className="flex items-center gap-2 border-b border-border/60 px-2 pb-2.5 text-sm font-semibold">
            <LayoutGrid className="h-4 w-4 text-primary" />
            <span>Danh mục shop</span>
          </div>
          <div className="mt-2 space-y-1">
            <button
              type="button"
              onClick={() => setSelectedCategory('ALL')}
              className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs font-medium transition-colors cursor-pointer ${
                selectedCategory === 'ALL'
                  ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400'
                  : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'
              }`}
            >
              <span>Tất cả sản phẩm</span>
              <span className="text-[11px] opacity-75">{products.length}</span>
            </button>
            {categoryOptions.map(([id, info]) => (
              <button
                key={id}
                type="button"
                onClick={() => setSelectedCategory(id)}
                className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium transition-colors cursor-pointer ${
                  selectedCategory === id
                    ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400'
                    : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'
                }`}
              >
                <span className="truncate">{info.name}</span>
                <span className="text-[11px] opacity-75 shrink-0">
                  {info.count}
                </span>
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* Categories Horizontal Pills - Mobile */}
      {categoryOptions.length > 0 && (
        <div className="lg:hidden flex overflow-x-auto hide-scrollbar gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory('ALL')}
            className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              selectedCategory === 'ALL'
                ? 'bg-rose-600 text-white'
                : 'border border-border bg-card text-muted-foreground'
            }`}
          >
            Tất cả ({products.length})
          </button>
          {categoryOptions.map(([id, info]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSelectedCategory(id)}
              className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                selectedCategory === id
                  ? 'bg-rose-600 text-white'
                  : 'border border-border bg-card text-muted-foreground'
              }`}
            >
              {info.name}
            </button>
          ))}
        </div>
      )}

      {/* Main Product Grid */}
      <div className="lg:col-span-9 xl:col-span-10 space-y-4">
        {/* Sort Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/70 bg-card px-4 py-3 shadow-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground mr-1">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Sắp xếp:
            </span>
            {(
              [
                ['popular', 'Phổ biến'],
                ['newest', 'Mới nhất'],
                ['bestselling', 'Bán chạy'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setSortBy(key)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  sortBy === key
                    ? 'bg-rose-600 text-white shadow-2xs'
                    : 'bg-muted/60 text-foreground hover:bg-muted'
                }`}
              >
                {label}
              </button>
            ))}

            <Select
              value={
                sortBy === 'price_asc' || sortBy === 'price_desc' ? sortBy : ''
              }
              onValueChange={(val) => setSortBy(val as SortMode)}
            >
              <SelectTrigger className="w-[150px] h-8 text-xs">
                <SelectValue placeholder="Sắp xếp giá" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="price_asc">Giá: Thấp → Cao</SelectItem>
                  <SelectItem value="price_desc">Giá: Cao → Thấp</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <Badge variant="secondary" className="text-xs font-normal">
            {filteredProducts.length} sản phẩm
          </Badge>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-3">
          {isLoading ? (
            Array.from({ length: 10 }).map((_, i) => (
              <CartProductSkeleton key={i} />
            ))
          ) : filteredProducts.length > 0 ? (
            filteredProducts.map((product: any) => (
              <CartProduct key={product.id} data={product} />
            ))
          ) : (
            <div className="col-span-full rounded-2xl border border-dashed border-border/80 bg-card/60 py-16 text-center flex flex-col items-center gap-2">
              <PackageOpen className="h-10 w-10 text-muted-foreground/60" />
              <p className="text-sm font-medium text-foreground">
                Không tìm thấy sản phẩm nào
              </p>
              {searchQuery && (
                <p className="text-xs text-muted-foreground">
                  Thử tìm với từ khóa khác hoặc xóa bộ lọc danh mục.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
