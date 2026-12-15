'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowRight,
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  Package,
  Search,
  Sparkles,
  Star,
  Store,
  Users,
  X,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useTranslation } from 'react-i18next';

export interface TShop {
  shopid: number;
  id?: number;
  slug: string;
  name: string;
  description?: string;
  ratingStar?: number;
  itemCount?: number;
  followerCount?: number | null;
  logo?: string;
  banner?: string | null;
  cover?: string | null;
}

type SortOption = 'rating-high' | 'products-high' | 'name-asc' | 'name-desc';

type ShopPageProps = {
  initialShops?: TShop[];
};

export default function ShopPage({ initialShops = [] }: ShopPageProps) {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('rating-high');
  const [currentPage, setCurrentPage] = useState(1);
  const shopsPerPage = 12;

  const filteredAndSortedShops = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = initialShops.filter(
      (shop) =>
        !q ||
        (shop.name || '').toLowerCase().includes(q) ||
        (shop.description || '').toLowerCase().includes(q) ||
        (shop.slug || '').toLowerCase().includes(q),
    );

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'name-asc':
          return (a.name || '').localeCompare(b.name || '');
        case 'name-desc':
          return (b.name || '').localeCompare(a.name || '');
        case 'rating-high':
          return Number(b.ratingStar ?? 0) - Number(a.ratingStar ?? 0);
        case 'products-high':
          return Number(b.itemCount ?? 0) - Number(a.itemCount ?? 0);
        default:
          return 0;
      }
    });
  }, [searchQuery, sortBy, initialShops]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredAndSortedShops.length / shopsPerPage),
  );
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * shopsPerPage;
  const paginatedShops = filteredAndSortedShops.slice(
    startIndex,
    startIndex + shopsPerPage,
  );

  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
    setCurrentPage(1);
  };

  const handleSortChange = (sort: SortOption) => {
    setSortBy(sort);
    setCurrentPage(1);
  };

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-4 pb-12 space-y-6">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-zinc-800 bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-800 p-6 sm:p-9 text-white shadow-sm">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-amber-300 backdrop-blur-xs">
              <Sparkles className="h-3.5 w-3.5" />
              FastE Marketplace
            </span>
            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight">
              {t('shops.title')}
            </h1>
            <p className="text-sm sm:text-base text-zinc-300">
              {t('shops.subtitle')}
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-zinc-300">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1">
                <Store className="h-3.5 w-3.5 text-rose-400" />
                <b className="text-white">{initialShops.length}</b> gian hàng
                đang hoạt động
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1">
                <BadgeCheck className="h-3.5 w-3.5 text-sky-400" />
                Kiểm duyệt chính hãng
              </span>
            </div>
          </div>

          <Button
            asChild
            size="lg"
            className="rounded-full bg-rose-600 hover:bg-rose-700 text-white shrink-0 cursor-pointer"
          >
            <Link href="/seller/register">
              Mở gian hàng miễn phí
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>

      {/* Search & Sort Toolbar */}
      <section className="rounded-2xl border border-border/70 bg-card p-3.5 sm:p-4 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="text"
              placeholder={t('shops.searchPlaceholder')}
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="pl-10 pr-9 rounded-full bg-muted/40 border-border/70"
              aria-label={t('shops.searchPlaceholder')}
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Xóa tìm kiếm"
                onClick={() => handleSearchChange('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Badge variant="secondary" className="text-xs font-normal">
              {filteredAndSortedShops.length} gian hàng
            </Badge>
            <Select
              value={sortBy}
              onValueChange={(v) => handleSortChange(v as SortOption)}
            >
              <SelectTrigger className="w-[190px] rounded-full h-9 text-xs">
                <SelectValue placeholder={t('shops.sortBy')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="rating-high">
                  {t('shops.sortOptions.ratingHigh')}
                </SelectItem>
                <SelectItem value="products-high">
                  {t('shops.sortOptions.productsHigh')}
                </SelectItem>
                <SelectItem value="name-asc">
                  {t('shops.sortOptions.nameAsc')}
                </SelectItem>
                <SelectItem value="name-desc">
                  {t('shops.sortOptions.nameDesc')}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </section>

      {/* Shops Grid */}
      {paginatedShops.length > 0 ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {paginatedShops.map((shop, index) => {
              const rating = Number(shop.ratingStar ?? 5);
              const itemsCount = Number(shop.itemCount ?? 0);
              const followersCount = Number(shop.followerCount ?? 0);
              const cover = shop.banner || shop.cover;

              return (
                <article key={shop.shopid || shop.id || index}>
                  <Link
                    href={`/shop/${shop.slug}`}
                    className="block h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-2xl"
                  >
                    <Card className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border/70 bg-card p-0 gap-0 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:border-primary/40 hover:shadow-md">
                      {/* Cover strip */}
                      <div className="relative h-24 w-full bg-gradient-to-r from-zinc-900 via-zinc-800 to-zinc-700 overflow-hidden">
                        {cover && (
                          <Image
                            src={cover}
                            alt={`${shop.name} cover`}
                            fill
                            sizes="(max-width: 640px) 100vw, 25vw"
                            className="object-cover opacity-80 group-hover:scale-105 transition-transform duration-300"
                          />
                        )}
                        <div className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 text-[11px] font-semibold text-white backdrop-blur-xs">
                          <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                          {rating.toFixed(1)}
                        </div>
                      </div>

                      <CardContent className="relative flex flex-1 flex-col justify-between p-4 pt-0 gap-4">
                        {/* Overlapping Logo + Name */}
                        <div>
                          <div className="-mt-9 mb-3 relative h-16 w-16 rounded-full overflow-hidden border-4 border-card bg-white shadow-md">
                            <Image
                              src={shop.logo || '/placeholder.png'}
                              alt={`${shop.name} logo`}
                              fill
                              sizes="64px"
                              className="object-cover"
                            />
                          </div>

                          <div className="flex items-center gap-1.5">
                            <h2 className="text-base font-bold text-foreground group-hover:text-primary transition-colors truncate">
                              {shop.name}
                            </h2>
                            <BadgeCheck className="h-4 w-4 text-blue-500 shrink-0" />
                          </div>

                          <p className="mt-1 text-xs text-muted-foreground line-clamp-2 min-h-[2rem]">
                            {shop.description ||
                              'Gian hàng chính hãng trên FastE.'}
                          </p>
                        </div>

                        {/* Stats & CTA */}
                        <div className="space-y-3">
                          <div className="grid grid-cols-2 gap-2 rounded-xl bg-muted/40 p-2.5 text-xs">
                            <div className="flex items-center gap-1.5 text-muted-foreground">
                              <Package className="h-3.5 w-3.5 text-primary shrink-0" />
                              <span className="truncate">
                                <b className="text-foreground tabular-nums">
                                  {itemsCount}
                                </b>{' '}
                                SP
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5 text-muted-foreground">
                              <Users className="h-3.5 w-3.5 text-rose-500 shrink-0" />
                              <span className="truncate">
                                <b className="text-foreground tabular-nums">
                                  {followersCount}
                                </b>{' '}
                                theo dõi
                              </span>
                            </div>
                          </div>

                          <div className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-border/80 bg-background py-2 text-xs font-semibold text-foreground group-hover:border-rose-600 group-hover:bg-rose-600 group-hover:text-white transition-colors">
                            <span>{t('shops.viewShop')}</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                </article>
              );
            })}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="pt-4 flex items-center justify-center gap-2">
              <Button
                variant="outline"
                size="sm"
                className="rounded-full"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={safePage === 1}
              >
                <ChevronLeft className="h-4 w-4 mr-1" />
                {t('blog.previous')}
              </Button>

              <div className="flex items-center gap-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (page) => (
                    <Button
                      key={page}
                      variant={safePage === page ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setCurrentPage(page)}
                      className={`h-8 w-8 rounded-full p-0 ${
                        safePage === page
                          ? 'bg-rose-600 hover:bg-rose-700 text-white'
                          : ''
                      }`}
                    >
                      {page}
                    </Button>
                  ),
                )}
              </div>

              <Button
                variant="outline"
                size="sm"
                className="rounded-full"
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                disabled={safePage === totalPages}
              >
                {t('blog.next')}
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          )}
        </>
      ) : (
        <div className="rounded-2xl border border-dashed border-border/80 bg-card/60 py-16 px-6 text-center flex flex-col items-center gap-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
            <Store className="h-7 w-7" />
          </div>
          <p className="text-base font-semibold text-foreground">
            {t('shops.noShops')}
          </p>
          <p className="text-xs text-muted-foreground max-w-sm">
            {t('shops.noShopsDesc')}
          </p>
          <Button
            variant="outline"
            size="sm"
            className="mt-1 rounded-full px-5"
            onClick={() => {
              setSearchQuery('');
              handleSortChange('rating-high');
            }}
          >
            {t('blog.clearFilters')}
          </Button>
        </div>
      )}
    </main>
  );
}
