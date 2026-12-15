'use client';

import CartProduct from '@/components/CardProduct';
import CardCategory from './partials/CardCategory';
import { Button } from '@/components/ui/button';
import BannerWeb from './partials/BannerWeb';
import { Flame, Sparkles, ArrowRight, Store } from 'lucide-react';
import { Card } from '@/components/ui/card';
import PrimaryProductCard from './partials/PrimaryProductCard';
import Image from 'next/image';
import Link from 'next/link';
import WelcomePopup from './partials/WelcomePopup';
import SidePromoBanners from './partials/SidePromoBanners';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import EmptyProductHome from './partials/EmptyProductHome';

interface TProps {
  data: [];
  totalItem: number;
  page: number;
  limit: number;
  totalPage: number;
  categories: Array<{ id: number | string; image?: string; name: string }>;
}

const HomePage = (props: TProps) => {
  const { data: products, categories } = props;
  const router = useRouter();
  const { t } = useTranslation(undefined, { useSuspense: false });
  const bestSelling = products?.slice(0, 7) || [];
  const newProducts = products?.slice(7) || [];

  return (
    <div className="container mx-auto max-w-7xl px-4 py-4 pb-12 space-y-6">
      <WelcomePopup />
      <SidePromoBanners />

      {/* Hero Banner & Highlights */}
      <BannerWeb />

      {/* Categories */}
      <CardCategory data={categories} />

      {/* Best Sellers Section */}
      <section className="rounded-2xl border border-border/70 bg-card p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-500/10 text-rose-600">
              <Flame aria-hidden="true" className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-semibold uppercase tracking-wide text-foreground">
                {t('product.bestSelling')}
              </h2>
              <p className="text-xs text-muted-foreground">
                Những sản phẩm được khách hàng săn đón nhiều nhất
              </p>
            </div>
          </div>
          <Link
            href="/product?page=1&limit=20"
            className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:text-rose-700 transition-colors"
          >
            <span>{t('common.viewMore')}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {bestSelling && bestSelling.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3 items-stretch">
            <div className="col-span-2">
              <Card className="rounded-xl bg-muted/30 max-h-[300px] h-full w-full text-xs gap-y-1 p-0 border border-border/60 transition-all duration-300 overflow-hidden hover:shadow-md">
                <PrimaryProductCard />
              </Card>
            </div>

            {bestSelling.map((product: any) => (
              <CartProduct key={product.id} data={product} />
            ))}
          </div>
        ) : (
          <EmptyProductHome />
        )}
      </section>

      {/* Mid-Page Promo Banner */}
      <Link
        href="/product?page=1&limit=20"
        className="group block rounded-2xl overflow-hidden border border-border/70 shadow-xs bg-card"
      >
        <Image
          src="https://cdnv2.tgdd.vn/mwg-static/tgdd/Banner/2f/bf/2fbff17f2d97cb69d9d10194b17611aa.png?w=1280&q=75"
          alt="Chương trình khuyến mãi nổi bật"
          width={1280}
          height={400}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 100vw, 1280px"
          className="w-full h-auto object-cover group-hover:scale-[1.01] transition-transform duration-500"
        />
      </Link>

      {/* New Products Section */}
      <section className="rounded-2xl border border-border/70 bg-card p-4 sm:p-5 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Sparkles aria-hidden="true" className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-semibold uppercase tracking-wide text-foreground">
                {t('product.newProducts')}
              </h2>
              <p className="text-xs text-muted-foreground">
                Cập nhật liên tục các mẫu mới nhất trên toàn sàn
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-y-5 w-full">
          {newProducts && newProducts.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {newProducts.map((product: any, index) => (
                <CartProduct key={`${product.id}-${index}`} data={product} />
              ))}
            </div>
          ) : (
            <EmptyProductHome />
          )}

          <div className="flex justify-center pt-1">
            <Button
              variant="outline"
              size="lg"
              className="rounded-full px-10 sm:px-16 border-primary/40 text-primary hover:bg-primary hover:text-primary-foreground transition-colors cursor-pointer"
              onClick={() => router.push('/product?page=1&limit=20')}
            >
              {t('common.viewMore')}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* Marketplace / Seller CTA Strip */}
      <section className="rounded-2xl border border-border/70 bg-muted/40 p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
            <Store className="h-4 w-4" />
            FastE Marketplace
          </div>
          <h2 className="text-lg sm:text-xl font-bold tracking-tight text-foreground">
            Khám phá hàng nghìn gian hàng chính hãng hoặc bắt đầu kinh doanh ngay
          </h2>
          <p className="text-sm text-muted-foreground max-w-2xl">
            Mua sắm an tâm với chính sách bảo vệ người mua, hoặc mở gian hàng miễn
            phí trên FastE để tiếp cận khách hàng toàn quốc.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Button
            variant="outline"
            onClick={() => router.push('/shop')}
            className="cursor-pointer"
          >
            Khám phá gian hàng
          </Button>
          <Button
            onClick={() => router.push('/seller/register')}
            className="cursor-pointer"
          >
            Đăng ký bán hàng
            <ArrowRight className="ml-1.5 h-4 w-4" />
          </Button>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
