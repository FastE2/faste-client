'use client';

import Image from 'next/image';
import Link from 'next/link';
import {
  PackageOpen,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  ArrowRight,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useCallback, useEffect, useRef, useState } from 'react';

const EmptyCategory = () => {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <PackageOpen className="w-10 h-10 text-muted-foreground mb-3" />
      <h3 className="text-base font-semibold mb-1">Chưa có danh mục</h3>
      <p className="text-xs text-muted-foreground mb-3 max-w-sm">
        Hiện chưa có danh mục sản phẩm nào khả dụng.
      </p>
      <Link href="/product" className="text-xs font-medium text-primary hover:underline">
        Xem tất cả sản phẩm
      </Link>
    </div>
  );
};

const CardCategory = ({
  data,
}: {
  data: Array<{ id: number | string; image?: string; name: string }>;
}) => {
  const { t } = useTranslation();
  const viewportRef = useRef<HTMLDivElement>(null);
  const [canScrollPrevious, setCanScrollPrevious] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  const updateNavigation = useCallback(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    setCanScrollPrevious(viewport.scrollLeft > 1);
    setCanScrollNext(
      viewport.scrollLeft + viewport.clientWidth < viewport.scrollWidth - 1,
    );
  }, []);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    updateNavigation();
    const resizeObserver = new ResizeObserver(updateNavigation);
    resizeObserver.observe(viewport);
    viewport.addEventListener('scroll', updateNavigation, { passive: true });

    return () => {
      resizeObserver.disconnect();
      viewport.removeEventListener('scroll', updateNavigation);
    };
  }, [data.length, updateNavigation]);

  const scroll = (direction: -1 | 1) => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    viewport.scrollBy({
      left: direction * viewport.clientWidth,
      behavior: 'smooth',
    });
  };

  return (
    <section className="relative w-full rounded-2xl border border-border/70 bg-card shadow-xs overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border/60 px-4 py-3.5 sm:px-5">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <LayoutGrid className="h-4 w-4" />
          </div>
          <h2 className="text-sm sm:text-base font-semibold uppercase tracking-wide text-foreground">
            {t('navigation.categories')}
          </h2>
        </div>
        <Link
          href="/product"
          className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-primary transition-colors"
        >
          <span>Xem tất cả</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {data.length > 0 ? (
        <div className="relative">
          <div
            ref={viewportRef}
            className="hide-scrollbar w-full overflow-x-auto overscroll-x-contain scroll-smooth"
          >
            <div className="grid h-76 grid-flow-col grid-rows-2 auto-cols-[33.33%] sm:auto-cols-[25%] md:auto-cols-[20%] lg:auto-cols-[14.28%]">
              {data.map((item: any, index: number) => (
                <Link
                  href={'/product?categoryIds=' + item.id}
                  key={item.id + index + 'skeleton'}
                  data-category-card="true"
                  className="group flex flex-col items-center justify-center gap-2.5 p-3 h-38 bg-card border-r border-b border-border/50 w-full snap-start hover:bg-muted/40 transition-colors"
                >
                  <div className="relative h-16 w-16 sm:h-[72px] sm:w-[72px] rounded-full bg-muted/60 ring-1 ring-border/60 overflow-hidden group-hover:ring-primary/50 group-hover:scale-105 transition-all">
                    <Image
                      src={item.image ? item.image : '/vercel.svg'}
                      fill
                      sizes="72px"
                      alt={item.name}
                      className="object-cover"
                    />
                  </div>
                  <div className="max-w-[110px] text-center text-xs sm:text-[13px] font-medium text-foreground/90 group-hover:text-primary line-clamp-2 leading-snug transition-colors">
                    {item.name}
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <button
            type="button"
            aria-label="Previous categories"
            disabled={!canScrollPrevious}
            onClick={() => scroll(-1)}
            className="absolute left-2 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background/95 shadow-md transition-opacity cursor-pointer disabled:pointer-events-none disabled:opacity-0"
          >
            <ChevronLeft aria-hidden="true" className="h-5 w-5" />
          </button>
          <button
            type="button"
            aria-label="Next categories"
            disabled={!canScrollNext}
            onClick={() => scroll(1)}
            className="absolute right-2 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background/95 shadow-md transition-opacity cursor-pointer disabled:pointer-events-none disabled:opacity-0"
          >
            <ChevronRight aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>
      ) : (
        <EmptyCategory />
      )}
    </section>
  );
};

export default CardCategory;
