'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import {
  ArrowLeft,
  ExternalLink,
  Monitor,
  Save,
  Smartphone,
} from 'lucide-react';

import { LoadingDialog } from '@/components/loading/LoadingDialog';
import { AddWidgets } from '@/components/storefront-config/add-widgets';
import DesktopPreview from '@/components/storefront-config/desktop-preview';
import MobilePreview from '@/components/storefront-config/mobile-preview';
import WidgetPanel from '@/components/storefront-config/widget-panel';
import { toastify } from '@/components/ToastNotification';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ROUTE_CONFIG } from '@/configs/router';
import { useAuth } from '@/hooks';
import { getDetailShopById } from '@/services/shop.service';
import {
  AddWidget,
  deleteWidget,
  getAllWidgets,
  updateManyWidgets,
  updateWidgetById,
} from '@/services/widget.service';
import { getDefaultWidgetViewConfig } from '@/configs/widget-template';
import { StoreConfig, TitleWidgetViewConfig, Widget, WidgetType } from '@/types/widget';

const AlertConfirm = dynamic(() => import('@/components/AlertConfirm'), {
  loading: () => <LoadingDialog isLoading />,
  ssr: false,
});

interface TProps {
  templateId: number;
}

export const TemplateWidgetDetailPage = (props: TProps) => {
  const { templateId } = props;
  const [config, setConfig] = useState<StoreConfig>({
    storeName: '',
    storeAvatar: '',
    followers: 0,
    ratingStar: 5,
    itemCount: 0,
    widgets: [],
  });
  const [activeTab, setActiveTab] = useState<string>('computer');
  const [isInitialLoading, setIsInitialLoading] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [confirmDialog, setConfirmDialog] = useState<{
    itemId: string | null;
    open: boolean;
  }>({
    itemId: null,
    open: false,
  });

  const { user } = useAuth();

  const handleToggleWidget = (widgetId: string) => {
    setConfig((prev) => ({
      ...prev,
      widgets: prev.widgets.map((w) =>
        w.id === widgetId ? { ...w, isVisible: !w.isVisible } : w,
      ),
    }));
  };

  const handleReorderWidgets = (widgets: Widget[]) => {
    setConfig((prev) => ({
      ...prev,
      widgets,
    }));
  };

  const handleUpdateWidgetConfig = async (
    widgetId: string,
    viewConfig: TitleWidgetViewConfig | Record<string, any>,
  ): Promise<boolean> => {
    try {
      const res = await updateWidgetById(Number(widgetId), { viewConfig });
      if (res.status === 'success') {
        setConfig((prev) => ({
          ...prev,
          widgets: prev.widgets.map((w) =>
            w.id === widgetId
              ? { ...w, viewConfig: res.data?.viewConfig ?? viewConfig }
              : w,
          ),
        }));
        toastify.success('Widget', 'Cập nhật cấu hình widget thành công.');
        return true;
      }
      toastify.error('Widget', res.message || 'Không thể cập nhật widget.');
      return false;
    } catch {
      toastify.error('Widget', 'Có lỗi xảy ra khi cập nhật widget.');
      return false;
    }
  };

  const handleDeleteWidget = (widgetId: string) => {
    setConfirmDialog({ itemId: widgetId, open: true });
  };

  const handleCloseAlertConfirm = () => {
    setConfirmDialog({ itemId: null, open: false });
  };

  const handleConfirmDeleteWidget = async () => {
    setIsLoading(true);
    if (!confirmDialog.itemId) {
      toastify.error('', 'Có lỗi xảy ra vui lòng thử lại!');
    } else {
      try {
        const res = await deleteWidget(Number(confirmDialog.itemId));
        if (res.status === 'success') {
          toastify.success('', res.message);
          setConfig((prev) => ({
            ...prev,
            widgets: prev.widgets.filter((w) => w.id !== confirmDialog.itemId),
          }));
        } else {
          toastify.error('', res.message);
        }
      } catch {
        toastify.error('', 'Có lỗi xảy ra vui lòng thử lại!');
      }
    }
    setIsLoading(false);
  };

  const handleAddWidget = () => {
    const newWidget: Widget = {
      id: Date.now().toString(),
      type: WidgetType.PRODUCTS_ALL,
      label: 'Widget sản phẩm',
      icon: 'streamline-cyber:shopping-product',
      isVisible: true,
      widgetIndex: config.widgets.length,
    };
    setConfig((prev) => ({
      ...prev,
      widgets: [...prev.widgets, newWidget],
    }));
  };

  const handleAddWidgetTemplete = async (data: Omit<Widget, 'widgetIndex'>) => {
    if (config.widgets.length > 10) {
      toastify.error(
        '',
        'Đã có 10 widget được hiện (không tính tiêu đề), hãy ẩn bớt để thêm widget.',
      );
      return;
    }
    setIsLoading(true);
    try {
      const resolvedViewConfig =
        data.viewConfig ?? getDefaultWidgetViewConfig(data.type);

      const res = await AddWidget({
        templateId,
        refViewId: templateId,
        isVisible: true,
        widgetIndex: config.widgets.length,
        name: data.label,
        type: data.type,
        viewConfig: resolvedViewConfig,
      });
      if (res.status === 'success') {
        const newWidget: Widget = {
          id: res.data.id,
          type: data.type,
          label: data.label,
          icon: data.icon,
          isVisible: true,
          widgetIndex: config.widgets.length,
          viewConfig: res.data.viewConfig ?? resolvedViewConfig,
        };
        setConfig((prev) => ({
          ...prev,
          widgets: [...prev.widgets, newWidget],
        }));
        toastify.success('', res.message);
        return;
      }
      toastify.error('', res.message);
    } catch {
      toastify.error('', 'Đã có lỗi xảy ra vui lòng thử lại sau vài giây');
    } finally {
      setIsLoading(false);
    }
  };

  const handleApply = async () => {
    setIsLoading(true);
    try {
      const newWidgetFillter = config.widgets.map((item) => ({
        id: Number(item.id),
        name: item.label,
        type: item.type,
        widgetIndex: item.widgetIndex,
        isVisible: item.isVisible,
        viewConfig:
          item.viewConfig ?? getDefaultWidgetViewConfig(item.type),
      }));
      const res = await updateManyWidgets(templateId, {
        widgets: newWidgetFillter,
      });
      if (res.status === 'error') {
        toastify.error('', res.message);
        return;
      }
      toastify.success('', res.message);
    } catch {
      toastify.error('', 'Có lỗi xảy ra vui lòng thử lại');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    const fetchDataTemplateWidget = async (
      currentTemplateId: number,
      userId: number,
    ) => {
      setIsInitialLoading(true);
      try {
        const [resShop, resWidget] = await Promise.all([
          getDetailShopById(userId),
          getAllWidgets(currentTemplateId),
        ]);
        if (!active) return;

        if (resShop.status === 'success' && resWidget.status === 'success') {
          const shopData = resShop.data ?? {};
          setConfig({
            shopId: shopData.shopid ?? shopData.id,
            shopSlug: shopData.slug,
            followers: Number(shopData.followerCount ?? 0),
            ratingStar: Number(shopData.ratingStar ?? 5),
            itemCount: Number(shopData.itemCount ?? 0),
            storeAvatar: shopData.logo || '',
            storeBanner: shopData.banner || shopData.cover || '',
            storeName: shopData.name || 'Gian hàng của bạn',
            theme: shopData.Template?.[0]?.theme,
            widgets: Array.isArray(resWidget.data) ? resWidget.data : [],
          });
        } else {
          toastify.error('Lỗi khi lấy dữ liệu');
        }
      } catch {
        if (active) toastify.error('Lỗi khi lấy dữ liệu');
      } finally {
        if (active) setIsInitialLoading(false);
      }
    };

    if (templateId && user?.id) {
      void fetchDataTemplateWidget(templateId, user.id);
    }
    return () => {
      active = false;
    };
  }, [templateId, user?.id]);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <AlertConfirm
        onClose={handleCloseAlertConfirm}
        type="warning"
        onConfirm={handleConfirmDeleteWidget}
        open={confirmDialog.open}
        title="Xác nhận xóa widget"
        description="Bạn có chắc chắn muốn xóa widget này khỏi mẫu thiết kế?"
      />

      <LoadingDialog isLoading={isLoading} />

      {/* Studio Header */}
      <header className="sticky top-0 z-30 border-b border-border/70 bg-card/95 backdrop-blur-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          {/* Left: Back + Title */}
          <div className="flex items-center gap-3">
            <Button
              asChild
              variant="ghost"
              size="icon"
              className="h-9 w-9 rounded-xl"
              aria-label="Quay lại danh sách mẫu"
            >
              <Link href={ROUTE_CONFIG.SELLER.STORE.DESIGN}>
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
            <div>
              <h1 className="text-sm font-bold text-foreground sm:text-base">
                Thiết kế gian hàng
              </h1>
              <p className="text-xs text-muted-foreground">
                {config.storeName || 'Đang tải gian hàng...'} • Mẫu #{templateId}
              </p>
            </div>
          </div>

          {/* Center: Device Switcher */}
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="h-9 rounded-xl bg-muted/70 p-1">
              <TabsTrigger
                value="computer"
                className="gap-1.5 rounded-lg px-3 text-xs font-medium"
              >
                <Monitor className="h-3.5 w-3.5" />
                Máy tính
              </TabsTrigger>
              <TabsTrigger
                value="phone"
                className="gap-1.5 rounded-lg px-3 text-xs font-medium"
              >
                <Smartphone className="h-3.5 w-3.5" />
                Điện thoại
              </TabsTrigger>
            </TabsList>
          </Tabs>

          {/* Right: Actions */}
          <div className="flex items-center gap-2">
            {config.shopSlug && (
              <Button
                asChild
                variant="outline"
                size="sm"
                className="hidden h-9 rounded-xl border-border/70 sm:inline-flex"
              >
                <Link
                  href={`/shop/${config.shopSlug}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
                  Xem gian hàng
                </Link>
              </Button>
            )}
            <AddWidgets onAddWidget={handleAddWidgetTemplete} />
            <Button
              size="sm"
              className="h-9 rounded-xl bg-rose-600 px-4 font-semibold text-white hover:bg-rose-700"
              onClick={handleApply}
            >
              <Save className="mr-1.5 h-3.5 w-3.5" />
              Áp dụng
            </Button>
          </div>
        </div>
      </header>

      {/* Main Studio Area */}
      <div className="flex flex-1 flex-col lg:h-[calc(100vh-61px)] lg:flex-row lg:overflow-hidden">
        {/* Left: Live Storefront Preview Canvas */}
        <div className="flex-1 overflow-auto bg-muted/35 p-4 sm:p-6">
          {isInitialLoading ? (
            <div className="mx-auto max-w-5xl space-y-4">
              <Skeleton className="h-52 w-full rounded-2xl" />
              <Skeleton className="h-44 w-full rounded-2xl" />
              <Skeleton className="h-64 w-full rounded-2xl" />
            </div>
          ) : (
            <>
              {activeTab === 'phone' && (
                <MobilePreview
                  config={config}
                  onReorderWidgets={handleReorderWidgets}
                />
              )}
              {activeTab === 'computer' && (
                <DesktopPreview
                  config={config}
                  onReorderWidgets={handleReorderWidgets}
                />
              )}
            </>
          )}
        </div>

        {/* Right: Widget Panel */}
        <div className="w-full shrink-0 border-t border-border/70 bg-card lg:h-full lg:w-[380px] lg:border-l lg:border-t-0 xl:w-[420px]">
          <WidgetPanel
            widgets={config.widgets}
            shopId={config.shopId}
            onToggleWidget={handleToggleWidget}
            onReorderWidgets={handleReorderWidgets}
            onDeleteWidget={handleDeleteWidget}
            onAddWidget={handleAddWidget}
            onUpdateWidgetConfig={handleUpdateWidgetConfig}
          />
        </div>
      </div>
    </div>
  );
};
