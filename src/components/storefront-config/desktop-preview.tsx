'use client';

import { useState } from 'react';
import Image from 'next/image';
import {
  BadgeCheck,
  GripVertical,
  Lock,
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
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Icon } from '@iconify/react';
import { useTranslation } from 'react-i18next';

import WidgetRenderer from '@/components/storefront-config/widget-renderer';
import { Button } from '@/components/ui/button';
import { widgetIconLabel } from '@/configs/template';
import { StoreConfig, Widget } from '@/types/widget';
import { AllProducts } from '@/views/pages/shop/shop-details/partials/AllProducts';

type PreviewTab = 'store' | 'all-products' | 'today-flash-sale' | 'profile';

interface DesktopPreviewProps {
  config: StoreConfig;
  onReorderWidgets?: (widgets: Widget[]) => void;
}

export default function DesktopPreview({
  config,
  onReorderWidgets,
}: DesktopPreviewProps) {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<PreviewTab>('store');
  const [searchQuery, setSearchQuery] = useState('');

  const enabledWidgets = config.widgets
    .filter((w) => w.isVisible)
    .sort((a, b) => a.widgetIndex - b.widgetIndex);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id && onReorderWidgets) {
      const oldIndex = config.widgets.findIndex((w) => w.id === active.id);
      const newIndex = config.widgets.findIndex((w) => w.id === over.id);

      const reorderedWidgets = arrayMove(
        config.widgets,
        oldIndex,
        newIndex,
      ).map((widget, index) => ({
        ...widget,
        widgetIndex: index,
      }));

      onReorderWidgets(reorderedWidgets);
    }
  };

  const shopSlug =
    config.shopSlug ||
    (config.storeName || 'my-shop').toLowerCase().replace(/\s+/g, '-');
  const ratingStar = Number(config.ratingStar ?? 5).toFixed(1);
  const followerCount = Number(config.followers ?? 0);
  const itemCount = Number(config.itemCount ?? 0);
  const hasAvatar =
    Boolean(config.storeAvatar) && config.storeAvatar !== 'null';

  const previewTabs: Array<{
    value: PreviewTab;
    label: string;
    icon: string;
  }> = [
    {
      value: 'store',
      label: t('shop.tabs.store', 'Cửa hàng'),
      icon: 'solar:shop-2-linear',
    },
    {
      value: 'all-products',
      label: t('shop.tabs.allProducts', 'Tất cả sản phẩm'),
      icon: 'solar:widget-linear',
    },
    {
      value: 'today-flash-sale',
      label: t('shop.tabs.todayFlashSale', 'Giá sốc hôm nay'),
      icon: 'solar:bolt-circle-linear',
    },
    {
      value: 'profile',
      label: t('shop.shopProfile', 'Hồ sơ cửa hàng'),
      icon: 'solar:user-id-linear',
    },
  ];

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    if (value.trim() && activeTab !== 'all-products') {
      setActiveTab('all-products');
    }
  };

  return (
    <div className="mx-auto w-full max-w-5xl">
      {/* Browser Frame */}
      <div className="overflow-hidden rounded-2xl border border-border/80 bg-background shadow-xl">
        {/* Browser Chrome */}
        <div className="flex items-center gap-3 border-b border-border/70 bg-muted/60 px-4 py-2.5">
          <div className="flex gap-1.5">
            <span className="h-3 w-3 rounded-full bg-rose-500/80" />
            <span className="h-3 w-3 rounded-full bg-amber-400/80" />
            <span className="h-3 w-3 rounded-full bg-emerald-500/80" />
          </div>
          <div className="flex flex-1 items-center gap-1.5 rounded-lg border border-border/60 bg-background px-3 py-1 text-xs text-muted-foreground">
            <Lock className="h-3 w-3 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span className="truncate font-mono">
              https://faste.vn/vi/shop/{shopSlug}
            </span>
          </div>
        </div>

        {/* Storefront Body (matches /vi/shop/[slug] 1:1) */}
        <div className="min-h-[640px] space-y-5 bg-muted/25 p-5">
          {/* Shop Storefront Hero Card */}
          <section className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-xs">
            {/* Banner / Cover Hero */}
            <div className="relative overflow-hidden px-6 py-7">
              {config.storeBanner ? (
                <>
                  <Image
                    src={config.storeBanner}
                    alt={`${config.storeName} banner`}
                    fill
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-zinc-950/90 via-zinc-950/75 to-zinc-950/60" />
                </>
              ) : (
                <div
                  className="absolute inset-0"
                  style={{
                    background: `linear-gradient(135deg, #18181b 0%, ${config.theme || '#27272a'} 100%)`,
                  }}
                />
              )}

              <div className="relative z-10 flex flex-col justify-between gap-5 md:flex-row md:items-center">
                {/* Shop Identity */}
                <div className="flex min-w-0 items-center gap-4">
                  <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-white/25 bg-white shadow-lg">
                    {hasAvatar ? (
                      <Image
                        src={config.storeAvatar}
                        alt={config.storeName || 'Shop'}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    ) : (
                      <Store className="h-9 w-9 text-zinc-700" />
                    )}
                  </div>

                  <div className="min-w-0 space-y-2">
                    <div className="flex items-center gap-2">
                      <h2 className="truncate text-2xl font-bold tracking-tight text-white">
                        {config.storeName || 'Tên cửa hàng'}
                      </h2>
                      <BadgeCheck className="h-5 w-5 shrink-0 text-sky-400" />
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs text-white/85">
                      <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 font-medium backdrop-blur-xs">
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
                <div className="flex shrink-0 items-center gap-2.5">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-9 rounded-xl border-white/25 bg-white/10 text-white backdrop-blur-xs hover:bg-white/20 hover:text-white"
                  >
                    <MessageCircle className="mr-1.5 h-4 w-4" />
                    {t('shop.chat')}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    className="h-9 rounded-xl bg-rose-600 text-white hover:bg-rose-700"
                  >
                    <Plus className="mr-1.5 h-4 w-4" />
                    {t('shop.follow')}
                  </Button>
                </div>
              </div>
            </div>

            {/* Interactive Surface Tabs & Shop Search Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 bg-card px-5">
              <div className="flex items-center gap-1 overflow-x-auto">
                {previewTabs.map((tab) => {
                  const isActive = activeTab === tab.value;
                  return (
                    <button
                      key={tab.value}
                      type="button"
                      onClick={() => setActiveTab(tab.value)}
                      className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap border-b-2 px-3.5 py-3 text-xs font-medium transition-colors ${
                        isActive
                          ? 'border-rose-600 text-rose-600'
                          : 'border-transparent text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      <Icon icon={tab.icon} className="h-4 w-4 shrink-0" />
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="my-2 flex h-8 w-56 items-center rounded-full border border-border/80 bg-muted/40 px-3 focus-within:border-rose-500/70 focus-within:bg-background">
                <Search className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  placeholder={t('shop.searchProductInShop')}
                  className="w-full bg-transparent px-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    aria-label="Xóa tìm kiếm"
                    onClick={() => setSearchQuery('')}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* Interactive Tab Body */}
          {activeTab === 'store' &&
            (enabledWidgets.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border/80 bg-card/60 px-6 py-16 text-center">
                <Store className="mb-2 h-9 w-9 text-muted-foreground/60" />
                <p className="text-sm font-semibold text-foreground">
                  Chưa có widget nào đang hiển thị
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Bấm &quot;Thêm widget&quot; ở thanh công cụ hoặc bật hiển thị ở bảng bên phải.
                </p>
              </div>
            ) : (
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext
                  items={enabledWidgets.map((w) => w.id)}
                  strategy={verticalListSortingStrategy}
                >
                  <div className="space-y-5">
                    {enabledWidgets.map((widget) => (
                      <SortableWidgetPreview
                        key={widget.id}
                        widget={widget}
                        shopId={config.shopId}
                      />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>
            ))}

          {activeTab === 'all-products' &&
            (config.shopId ? (
              <AllProducts shopId={config.shopId} searchQuery={searchQuery} />
            ) : (
              <div className="rounded-2xl border border-dashed border-border/80 bg-card p-10 text-center text-sm text-muted-foreground">
                Chưa có thông tin mã cửa hàng để tải sản phẩm.
              </div>
            ))}

          {activeTab === 'today-flash-sale' && (
            <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-border/70 bg-card px-6 py-14 text-center shadow-xs">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-600 dark:text-rose-400">
                <Zap className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold text-foreground">
                Chương trình Giá Sốc Hôm Nay
              </h3>
              <p className="max-w-md text-xs text-muted-foreground">
                Các sản phẩm Flash Sale của gian hàng sẽ hiển thị tự động tại mục
                này khi có khung giờ khuyến mãi đang diễn ra.
              </p>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="mt-1 rounded-xl"
                onClick={() => setActiveTab('all-products')}
              >
                Xem tất cả sản phẩm
              </Button>
            </div>
          )}

          {activeTab === 'profile' && (
            <div className="grid grid-cols-1 gap-4 rounded-2xl border border-border/70 bg-card p-6 shadow-xs sm:grid-cols-3">
              <div className="rounded-xl bg-muted/40 p-4">
                <p className="text-xs text-muted-foreground">Đánh giá trung bình</p>
                <p className="mt-1 text-xl font-bold text-foreground tabular-nums">
                  {ratingStar} / 5.0
                </p>
              </div>
              <div className="rounded-xl bg-muted/40 p-4">
                <p className="text-xs text-muted-foreground">Người theo dõi</p>
                <p className="mt-1 text-xl font-bold text-foreground tabular-nums">
                  {followerCount.toLocaleString()}
                </p>
              </div>
              <div className="rounded-xl bg-muted/40 p-4">
                <p className="text-xs text-muted-foreground">Tổng sản phẩm</p>
                <p className="mt-1 text-xl font-bold text-foreground tabular-nums">
                  {itemCount.toLocaleString()}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function SortableWidgetPreview({
  widget,
  shopId,
}: {
  widget: Widget;
  shopId?: number;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: widget.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.75 : 1,
  };

  const widgetMeta = widgetIconLabel[widget.type];

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="group relative touch-none rounded-2xl ring-1 ring-transparent transition-all hover:ring-rose-500/50"
    >
      {/* Subtle Hover Drag Indicator */}
      <div className="pointer-events-none absolute -top-2.5 left-3 z-20 inline-flex items-center gap-1 rounded-full bg-rose-600 px-2.5 py-0.5 text-[10px] font-semibold text-white opacity-0 shadow-sm transition-opacity group-hover:opacity-100">
        <GripVertical className="h-3 w-3" />
        {widgetMeta?.label || widget.label || widget.type}
      </div>

      <WidgetRenderer widget={widget} shopId={shopId} />
    </div>
  );
}
