'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import { Icon } from '@iconify/react';
import {
  BadgeCheck,
  Check,
  MessageCircle,
  Package,
  Plus,
  Search,
  Star,
  Store,
  Users,
  X,
  Zap,
} from 'lucide-react';
import WidgetRenderer from '@/components/storefront-config/widget-renderer';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AllProducts } from './partials/AllProducts';
import ShopInfo from './partials/ShopInfo';
import { useTranslation } from 'react-i18next';

type TProps = {
  shop: any;
};

const ShopDetails = ({ shop }: TProps) => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('store');
  const [searchQuery, setSearchQuery] = useState('');
  const [isFollowing, setIsFollowing] = useState(false);

  const tabs = [
    {
      value: 'store',
      label: t('shop.tabs.store'),
      icon: 'solar:shop-2-linear',
    },
    {
      value: 'all-products',
      label: t('shop.tabs.allProducts'),
      icon: 'solar:widget-linear',
    },
    {
      value: 'today-flash-sale',
      label: t('shop.tabs.todayFlashSale'),
      icon: 'solar:bolt-circle-linear',
    },
    {
      value: 'profile',
      label: t('shop.shopProfile'),
      icon: 'solar:user-id-linear',
    },
  ];

  const templateWidgets = useMemo(() => {
    const raw = shop?.Template?.[0]?.widgets;
    if (!Array.isArray(raw)) return [];
    return [...raw].sort((a: any, b: any) => a.widgetIndex - b.widgetIndex);
  }, [shop]);

  const followerCount = Number(shop?.followerCount ?? 0) + (isFollowing ? 1 : 0);
  const itemCount = Number(shop?.itemCount ?? 0);
  const ratingStar = Number(shop?.ratingStar ?? 5).toFixed(1);
  const coverImage = shop?.banner || shop?.cover;

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    if (value.trim() && activeTab !== 'all-products') {
      setActiveTab('all-products');
    }
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-4 pb-12 space-y-6">
      {/* Shop Storefront Hero Card */}
      <section className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-xs">
        {/* Banner / Cover Hero */}
        <div className="relative px-5 sm:px-8 py-7 sm:py-9 overflow-hidden">
          {coverImage ? (
            <>
              <Image
                src={coverImage}
                alt={`${shop.name} banner`}
                fill
                priority
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-zinc-950/90 via-zinc-950/75 to-zinc-950/60" />
            </>
          ) : (
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(135deg, #18181b 0%, ${shop?.Template?.[0]?.theme || '#27272a'} 100%)`,
              }}
            />
          )}

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            {/* Shop Identity */}
            <div className="flex items-center gap-4 sm:gap-5 min-w-0">
              <div className="relative h-20 w-20 sm:h-24 sm:w-24 shrink-0 rounded-full overflow-hidden bg-white border-4 border-white/25 shadow-lg">
                <Image
                  src={shop.logo || '/placeholder.png'}
                  alt={shop.name}
                  fill
                  sizes="96px"
                  className="object-cover"
                />
              </div>

              <div className="min-w-0 space-y-2">
                <div className="flex items-center gap-2">
                  <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-white tracking-tight truncate">
                    {shop.name}
                  </h1>
                  <BadgeCheck className="h-5 w-5 sm:h-6 sm:w-6 text-sky-400 shrink-0" />
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs text-white/85">
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 backdrop-blur-xs font-medium">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {ratingStar} / 5.0
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 backdrop-blur-xs">
                    <Users className="h-3.5 w-3.5 text-sky-300" />
                    {t('shop.followers')}:{' '}
                    <b className="text-white tabular-nums">
                      {followerCount.toLocaleString()}
                    </b>
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 backdrop-blur-xs">
                    <Package className="h-3.5 w-3.5 text-emerald-300" />
                    <b className="text-white tabular-nums">
                      {itemCount.toLocaleString()}
                    </b>{' '}
                    sản phẩm
                  </span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2.5 shrink-0">
              <Button
                type="button"
                variant="outline"
                className="flex-1 md:flex-none rounded-xl bg-white/10 hover:bg-white/20 text-white border-white/25 backdrop-blur-xs cursor-pointer"
              >
                <MessageCircle className="mr-1.5 h-4 w-4" />
                {t('shop.chat')}
              </Button>
              <Button
                type="button"
                onClick={() => setIsFollowing((prev) => !prev)}
                className={`flex-1 md:flex-none rounded-xl cursor-pointer transition-colors ${
                  isFollowing
                    ? 'bg-white text-zinc-900 hover:bg-zinc-100'
                    : 'bg-rose-600 hover:bg-rose-700 text-white'
                }`}
              >
                {isFollowing ? (
                  <>
                    <Check className="mr-1.5 h-4 w-4" />
                    Đang theo dõi
                  </>
                ) : (
                  <>
                    <Plus className="mr-1.5 h-4 w-4" />
                    {t('shop.follow')}
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>

        {/* Clean Surface Tabs & Shop Search Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-t border-border/60 bg-card px-4 sm:px-6">
          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="w-full md:w-auto"
          >
            <TabsList className="w-full justify-start bg-transparent border-0 rounded-none h-auto p-0 gap-1 overflow-x-auto hide-scrollbar">
              {tabs.map((tab) => (
                <TabsTrigger
                  key={tab.value}
                  value={tab.value}
                  className="shrink-0 relative flex items-center gap-1.5 rounded-none border-0 border-b-2 border-transparent px-4 py-3.5 text-xs sm:text-sm font-medium text-muted-foreground hover:text-foreground data-[state=active]:border-rose-600 data-[state=active]:text-rose-600 data-[state=active]:shadow-none data-[state=active]:bg-transparent cursor-pointer whitespace-nowrap"
                >
                  <Icon icon={tab.icon} className="w-4 h-4 shrink-0" />
                  <span>{tab.label}</span>
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          {/* In-Shop Search */}
          <div className="pb-3 md:pb-0 w-full md:w-72">
            <div className="flex h-9 items-center rounded-full border border-border/80 bg-muted/40 px-3 focus-within:border-rose-500/70 focus-within:bg-background transition-all">
              <Search className="h-4 w-4 text-muted-foreground shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder={t('shop.searchProductInShop')}
                className="w-full bg-transparent px-2 text-xs sm:text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="Xóa tìm kiếm"
                  onClick={() => setSearchQuery('')}
                  className="text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Tab Content Area */}
      <div className="min-h-[520px]">
        {activeTab === 'store' && (
          <div className="space-y-6">
            {templateWidgets.length > 0 ? (
              templateWidgets.map((widget: any, index: number) => (
                <WidgetRenderer
                  key={widget.id ?? index}
                  widget={widget}
                  shopId={shop.shopid}
                />
              ))
            ) : (
              <div className="space-y-6">
                <div className="rounded-2xl border border-dashed border-border/80 bg-card/60 py-10 px-6 text-center flex flex-col items-center gap-2">
                  <Store className="h-9 w-9 text-muted-foreground/60" />
                  <p className="text-sm font-medium text-foreground">
                    Cửa hàng chưa tùy chỉnh giao diện trang chủ
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Dưới đây là toàn bộ sản phẩm hiện có của {shop.name}.
                  </p>
                </div>
                <AllProducts shopId={shop.shopid} searchQuery={searchQuery} />
              </div>
            )}
          </div>
        )}

        {activeTab === 'all-products' && (
          <AllProducts shopId={shop.shopid} searchQuery={searchQuery} />
        )}

        {activeTab === 'today-flash-sale' && (
          <div className="rounded-2xl border border-border/70 bg-card p-8 text-center flex flex-col items-center gap-3 shadow-xs">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-600">
              <Zap className="h-6 w-6" />
            </div>
            <h2 className="text-base font-semibold text-foreground">
              Flash Sale hôm nay của {shop.name}
            </h2>
            <p className="text-xs text-muted-foreground max-w-md">
              Hiện chưa có khung giờ Flash Sale nào đang diễn ra. Xem tất cả sản
              phẩm của gian hàng để không bỏ lỡ ưu đãi khác!
            </p>
            <Button
              type="button"
              size="sm"
              className="mt-1 rounded-full px-6 bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
              onClick={() => setActiveTab('all-products')}
            >
              Xem tất cả sản phẩm
            </Button>
          </div>
        )}

        {activeTab === 'profile' && <ShopInfo shop={shop} />}
      </div>
    </div>
  );
};

export default ShopDetails;
