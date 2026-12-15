'use client';

import { useState } from 'react';
import Image from 'next/image';
import {
  BadgeCheck,
  ChevronLeft,
  MessageCircle,
  MoreVertical,
  Package,
  Plus,
  Search,
  ShoppingCart,
  Star,
  Store,
  Users,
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
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { StoreConfig, Widget } from '@/types/widget';
import { AllProducts } from '@/views/pages/shop/shop-details/partials/AllProducts';

type PreviewTab = 'store' | 'all-products' | 'today-flash-sale' | 'profile';

interface MobilePreviewProps {
  config: StoreConfig;
  onReorderWidgets?: (widgets: Widget[]) => void;
}

export default function MobilePreview({
  config,
  onReorderWidgets,
}: MobilePreviewProps) {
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

  const ratingStar = Number(config.ratingStar ?? 5).toFixed(1);
  const followerCount = Number(config.followers ?? 0);
  const itemCount = Number(config.itemCount ?? 0);
  const hasAvatar =
    Boolean(config.storeAvatar) && config.storeAvatar !== 'null';

  const mobileTabs: Array<{ value: PreviewTab; label: string }> = [
    { value: 'store', label: 'Cửa hàng' },
    { value: 'all-products', label: 'Sản phẩm' },
    { value: 'today-flash-sale', label: 'Giá sốc' },
    { value: 'profile', label: 'Hồ sơ' },
  ];

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    if (value.trim() && activeTab !== 'all-products') {
      setActiveTab('all-products');
    }
  };

  return (
    <div className="mx-auto flex justify-center">
      {/* Phone Frame */}
      <div className="relative flex h-[740px] w-[375px] flex-col overflow-hidden rounded-[2.75rem] border-[12px] border-zinc-900 bg-background shadow-2xl">
        {/* Top Hero (Status Bar + Search + Shop Identity) */}
        <div className="relative shrink-0 overflow-hidden">
          {config.storeBanner ? (
            <>
              <Image
                src={config.storeBanner}
                alt={`${config.storeName} banner`}
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-zinc-950/90 via-zinc-950/80 to-zinc-950/85" />
            </>
          ) : (
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(135deg, #18181b 0%, ${config.theme || '#27272a'} 100%)`,
              }}
            />
          )}

          {/* Status Bar */}
          <div className="relative z-10 flex h-9 items-center justify-between px-5 text-xs font-medium text-white">
            <span>9:41</span>
            <div className="flex items-center gap-1">
              <Icon icon="mdi:signal" />
              <Icon icon="material-symbols:5g" />
              <Icon icon="gg:battery" />
            </div>
          </div>

          {/* App Search Bar */}
          <div className="relative z-10 flex items-center gap-2 px-3 pb-3 pt-1">
            <ChevronLeft className="h-5 w-5 shrink-0 text-white" />
            <div className="flex flex-1 items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 backdrop-blur-xs">
              <Search className="h-3.5 w-3.5 shrink-0 text-white/80" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder={t('shop.searchProductInShop')}
                className="w-full bg-transparent text-xs text-white placeholder:text-white/75 focus:outline-none"
              />
            </div>
            <div className="relative shrink-0">
              <ShoppingCart className="h-5 w-5 text-white" />
              <Badge className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full border border-white bg-rose-600 p-0 text-[10px] text-white">
                1
              </Badge>
            </div>
            <MoreVertical className="h-5 w-5 shrink-0 text-white" />
          </div>

          {/* Store Identity */}
          <div className="relative z-10 px-3.5 pb-4">
            <div className="flex items-center gap-3">
              <div className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-white/30 bg-white shadow">
                {hasAvatar ? (
                  <Image
                    src={config.storeAvatar}
                    alt={config.storeName || 'Shop'}
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                ) : (
                  <Store className="h-6 w-6 text-zinc-700" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1">
                  <h2 className="truncate text-sm font-bold text-white">
                    {config.storeName || 'Tên cửa hàng'}
                  </h2>
                  <BadgeCheck className="h-4 w-4 shrink-0 text-sky-400" />
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[10px] text-white/85">
                  <span className="inline-flex items-center gap-0.5 rounded-full bg-white/15 px-1.5 py-0.5">
                    <Star className="h-2.5 w-2.5 fill-amber-400 text-amber-400" />
                    {ratingStar}
                  </span>
                  <span className="inline-flex items-center gap-0.5 rounded-full bg-white/10 px-1.5 py-0.5">
                    <Users className="h-2.5 w-2.5 text-sky-300" />
                    {followerCount.toLocaleString()}
                  </span>
                  <span className="inline-flex items-center gap-0.5 rounded-full bg-white/10 px-1.5 py-0.5">
                    <Package className="h-2.5 w-2.5 text-emerald-300" />
                    {itemCount} SP
                  </span>
                </div>
              </div>

              <div className="flex shrink-0 flex-col gap-1.5">
                <Button
                  type="button"
                  size="sm"
                  className="h-7 rounded-lg bg-rose-600 px-2.5 text-[11px] font-semibold text-white hover:bg-rose-700"
                >
                  <Plus className="mr-0.5 h-3 w-3" />
                  {t('shop.follow')}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="h-7 rounded-lg border-white/25 bg-white/10 px-2.5 text-[11px] text-white hover:bg-white/20 hover:text-white"
                >
                  {t('shop.chat')}
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Navigation Tabs */}
        <div className="shrink-0 border-b border-border/70 bg-card px-2">
          <div className="flex items-center justify-around">
            {mobileTabs.map((tab) => {
              const isActive = activeTab === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setActiveTab(tab.value)}
                  className={`cursor-pointer border-b-2 px-2 py-2.5 text-[11px] transition-colors ${
                    isActive
                      ? 'border-rose-600 font-semibold text-rose-600'
                      : 'border-transparent font-medium text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="hide-scrollbar flex-1 overflow-y-auto bg-muted/25 p-3">
          {activeTab === 'store' &&
            (enabledWidgets.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border/80 bg-card/60 px-4 py-12 text-center">
                <Store className="mb-2 h-7 w-7 text-muted-foreground/60" />
                <p className="text-xs font-medium text-foreground">
                  Chưa có widget hiển thị
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragEnd={handleDragEnd}
                >
                  <SortableContext
                    items={enabledWidgets.map((w) => w.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    {enabledWidgets.map((widget) => (
                      <SortableWidgetPreview
                        key={widget.id}
                        widget={widget}
                        shopId={config.shopId}
                      />
                    ))}
                  </SortableContext>
                </DndContext>
              </div>
            ))}

          {activeTab === 'all-products' &&
            (config.shopId ? (
              <AllProducts shopId={config.shopId} searchQuery={searchQuery} />
            ) : (
              <div className="rounded-xl border border-dashed border-border/80 bg-card p-6 text-center text-xs text-muted-foreground">
                Chưa có thông tin mã cửa hàng.
              </div>
            ))}

          {activeTab === 'today-flash-sale' && (
            <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-border/70 bg-card px-4 py-10 text-center">
              <Zap className="h-6 w-6 text-rose-600" />
              <p className="text-xs font-semibold text-foreground">
                Giá Sốc Hôm Nay
              </p>
              <p className="text-[11px] text-muted-foreground">
                Sản phẩm Flash Sale của shop sẽ hiển thị tại đây.
              </p>
            </div>
          )}

          {activeTab === 'profile' && (
            <div className="space-y-2.5 rounded-xl border border-border/70 bg-card p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Đánh giá</span>
                <span className="font-semibold text-foreground tabular-nums">
                  {ratingStar} / 5.0
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Người theo dõi</span>
                <span className="font-semibold text-foreground tabular-nums">
                  {followerCount.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Sản phẩm</span>
                <span className="font-semibold text-foreground tabular-nums">
                  {itemCount.toLocaleString()}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Floating Chat Button */}
        <div className="absolute bottom-4 right-3 z-20">
          <button
            type="button"
            aria-label="Chat với shop"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-600 text-white shadow-lg hover:bg-rose-700"
          >
            <MessageCircle className="h-5 w-5" />
          </button>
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

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="touch-none rounded-xl ring-1 ring-transparent transition-all hover:ring-rose-500/50"
    >
      <WidgetRenderer widget={widget} shopId={shopId} />
    </div>
  );
}
