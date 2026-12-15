'use client';

import { memo, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import dayjs from 'dayjs';
import {
  Store,
  MessageCircle,
  CreditCard,
  Calendar,
  ExternalLink,
  Star,
  CheckCircle2,
  XCircle,
  RotateCcw,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import AlertConfirm from '@/components/AlertConfirm';
import { ROUTE_CONFIG } from '@/configs/router';
import { OrderStatus } from '@/enums';
import { cancelOrder } from '@/services/order.service';
import { toastify } from '@/components/ToastNotification';
import { useTranslation } from 'react-i18next';

interface OrderCardProps {
  order: any;
  handleProductRating: (id: number) => void;
  handleConfirnReceived: (id: number) => void;
  onOrderUpdated?: () => void;
}

const formatPrice = (price: number) =>
  new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    minimumFractionDigits: 0,
  }).format(price || 0);

const OrderCard = memo(function OrderCard({
  order,
  handleProductRating,
  handleConfirnReceived,
  onOrderUpdated,
}: OrderCardProps) {
  const { t } = useTranslation();
  const router = useRouter();

  const [openCancel, setOpenCancel] = useState(false);
  const [cancelOrderId, setCancelOrderId] = useState<string | null>(null);

  const ORDER_STATUS_META: Record<
    OrderStatus,
    { label: string; className: string }
  > = {
    [OrderStatus.PENDING_CONFIRMATION]: {
      label: t('order.status.pendingConfirmation'),
      className: 'bg-amber-500/15 text-amber-700 dark:text-amber-400',
    },
    [OrderStatus.PROCESSING]: {
      label: t('order.status.processing'),
      className: 'bg-sky-500/15 text-sky-700 dark:text-sky-400',
    },
    [OrderStatus.PENDING_PAYMENT]: {
      label: t('order.status.pendingPayment'),
      className: 'bg-yellow-500/15 text-yellow-700 dark:text-yellow-400',
    },
    [OrderStatus.PENDING_PICKUP]: {
      label: t('order.status.pendingPickup'),
      className: 'bg-blue-500/15 text-blue-700 dark:text-blue-400',
    },
    [OrderStatus.PENDING_DELIVERY]: {
      label: t('order.status.pendingDelivery'),
      className: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-400',
    },
    [OrderStatus.DELIVERED]: {
      label: t('order.status.delivered'),
      className: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400',
    },
    [OrderStatus.RECEIVED]: {
      label: t('order.status.delivered'),
      className: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400',
    },
    [OrderStatus.RETURNED]: {
      label: t('order.status.returned'),
      className: 'bg-orange-500/15 text-orange-700 dark:text-orange-400',
    },
    [OrderStatus.CANCELLED]: {
      label: t('order.status.cancelled'),
      className: 'bg-rose-500/15 text-rose-700 dark:text-rose-400',
    },
  };

  const getOrderStatusMeta = (status: OrderStatus) =>
    ORDER_STATUS_META[status] ?? {
      label: t('order.status.unknown'),
      className: 'bg-muted text-muted-foreground',
    };

  const handleNavigate = (path: string) => {
    router.push(path);
  };

  const openCancelConfirm = (id: string) => {
    setCancelOrderId(id);
    setOpenCancel(true);
  };

  const handleCancelOrder = async () => {
    if (!cancelOrderId) return;
    try {
      await cancelOrder(Number(cancelOrderId));
      toastify.success(
        t('order.status.updateSuccess'),
        t('order.status.updateSuccessDesc'),
      );
      onOrderUpdated?.();
    } catch {
      toastify.error(
        t('order.status.updateError'),
        t('order.status.updateErrorDesc'),
      );
    } finally {
      setOpenCancel(false);
      setCancelOrderId(null);
    }
  };

  const primaryOrder = order.orders[0];

  return (
    <article className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-xs transition-shadow hover:shadow-sm">
      <AlertConfirm
        open={openCancel}
        onClose={() => setOpenCancel(false)}
        onConfirm={handleCancelOrder}
        title={t('order.cancelConfirmTitle')}
        description={t('order.cancelConfirmDescription')}
      />

      {/* Orders in group */}
      {order.orders.map((od: any, odIdx: number) => {
        const statusMeta = getOrderStatusMeta(od.status);
        const items = Array.isArray(od.items) ? od.items : [];

        return (
          <div
            key={`${order.transactionId}-${od.id}`}
            className={odIdx > 0 ? 'border-t border-border/70' : ''}
          >
            {/* Shop & Status Header */}
            <div className="px-4 sm:px-5 py-3 border-b border-border/60 bg-muted/20 flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <div className="flex items-center gap-1.5 min-w-0">
                  <Store className="h-4 w-4 text-primary shrink-0" />
                  <span className="font-semibold text-sm text-foreground truncate max-w-[200px]">
                    {od.Shop?.name || `Shop #${od.shopId}`}
                  </span>
                </div>

                {od.Shop?.slug && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-6 rounded-full px-2.5 text-[11px] cursor-pointer"
                    onClick={() =>
                      handleNavigate(`${ROUTE_CONFIG.SHOP}/${od.Shop.slug}`)
                    }
                  >
                    {t('order.viewShop')}
                  </Button>
                )}

                <span className="text-xs font-mono text-muted-foreground">
                  #{od.id}
                </span>

                {od.createdAt && (
                  <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                    <Calendar className="h-3 w-3" />
                    {dayjs(od.createdAt).format('DD/MM/YYYY HH:mm')}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {od.paymentMethod && (
                  <Badge
                    variant="outline"
                    className="text-[10px] font-medium gap-1 px-2 py-0.5"
                  >
                    <CreditCard className="h-3 w-3" />
                    {od.paymentMethod}
                  </Badge>
                )}
                <Badge
                  variant="secondary"
                  className={`text-xs font-semibold ${statusMeta.className}`}
                >
                  {statusMeta.label}
                </Badge>
              </div>
            </div>

            {/* Items List */}
            <div className="divide-y divide-border/50 px-4 sm:px-5">
              {items.map((item: any, itemIdx: number) => {
                const attrs =
                  item.skuAttributes && typeof item.skuAttributes === 'object'
                    ? Object.entries(item.skuAttributes)
                    : [];
                const lineTotal =
                  Number(item.skuPrice ?? 0) * Number(item.quantity ?? 1);

                return (
                  <div
                    key={item.id ?? `${od.id}-${itemIdx}`}
                    className="flex items-start gap-3.5 py-4 cursor-pointer group"
                    onClick={() =>
                      handleNavigate(
                        `${ROUTE_CONFIG.USER.ORDER.ORDER_LIST}/${od.id}`,
                      )
                    }
                  >
                    <div className="relative h-20 w-20 shrink-0 rounded-xl border border-border/60 bg-muted overflow-hidden">
                      <Image
                        fill
                        sizes="80px"
                        src={item.image || '/placeholder.svg'}
                        alt={item.productName || 'Sản phẩm'}
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>

                    <div className="flex-1 min-w-0 space-y-1">
                      <h3 className="font-medium text-sm text-foreground line-clamp-2 group-hover:text-primary transition-colors">
                        {item.productName}
                      </h3>

                      {attrs.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-0.5">
                          {attrs.map(([k, v]) => (
                            <span
                              key={k}
                              className="rounded-md bg-muted px-2 py-0.5 text-[11px] text-muted-foreground"
                            >
                              {k}: {String(v)}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5">
                        <span className="text-xs text-muted-foreground">
                          Số lượng: <b className="text-foreground">x{item.quantity}</b>
                        </span>
                        <span className="text-sm font-semibold text-foreground tabular-nums">
                          {formatPrice(lineTotal)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}

      {/* Footer: Total & Actions */}
      <div className="bg-muted/30 px-4 sm:px-5 py-4 border-t border-border/60">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          {/* Review Deadline Hint */}
          <div className="text-xs text-muted-foreground">
            {primaryOrder.status === OrderStatus.RECEIVED &&
              !primaryOrder.isReviewed && (
                <div className="flex flex-wrap items-center gap-1">
                  <span>{t('order.reviewBefore')}</span>
                  <Tooltip>
                    <TooltipTrigger className="font-medium text-foreground underline cursor-pointer">
                      {dayjs(primaryOrder.updatedAt)
                        .add(30, 'day')
                        .format('DD-MM-YYYY')}
                    </TooltipTrigger>
                    <TooltipContent side="bottom">
                      <p className="max-w-[220px] text-xs">
                        {t('order.reviewPenaltyNote', {
                          date: dayjs(primaryOrder.updatedAt)
                            .add(30, 'day')
                            .format('DD-MM-YYYY'),
                        })}
                      </p>
                    </TooltipContent>
                  </Tooltip>
                </div>
              )}
          </div>

          <div className="flex flex-col sm:items-end gap-3">
            {/* Total Amount */}
            <div className="flex items-baseline justify-end gap-2">
              <span className="text-xs text-muted-foreground">
                {t('order.totalAmountLabel')}
              </span>
              <span className="text-lg sm:text-xl font-bold text-rose-600 dark:text-rose-500 tabular-nums">
                {formatPrice(order.totalAmount)}
              </span>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 rounded-lg text-xs cursor-pointer"
                onClick={() =>
                  handleNavigate(
                    `${ROUTE_CONFIG.USER.ORDER.ORDER_LIST}/${primaryOrder.id}`,
                  )
                }
              >
                <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
                {t('order.viewDetails', 'Xem chi tiết')}
              </Button>

              {/* CHỜ THANH TOÁN (Online) */}
              {order.paymentStatus === 'PENDING' &&
                primaryOrder.paymentMethod !== 'COD' &&
                primaryOrder.status === OrderStatus.PENDING_PAYMENT && (
                  <>
                    <Button
                      type="button"
                      size="sm"
                      className="h-8 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs cursor-pointer"
                      onClick={() =>
                        handleNavigate(
                          `${ROUTE_CONFIG.PAYMENT}/${order.transactionId}`,
                        )
                      }
                    >
                      {t('order.payNow')}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-8 rounded-lg text-xs text-rose-600 hover:text-rose-700 cursor-pointer"
                      onClick={() => openCancelConfirm(primaryOrder.id)}
                    >
                      <XCircle className="mr-1.5 h-3.5 w-3.5" />
                      {t('order.cancelOrder')}
                    </Button>
                  </>
                )}

              {/* CHỜ THANH TOÁN (COD) / CHỜ XÁC NHẬN */}
              {((order.paymentStatus === 'PENDING' &&
                primaryOrder.paymentMethod === 'COD' &&
                primaryOrder.status === OrderStatus.PENDING_PAYMENT) ||
                primaryOrder.status === OrderStatus.PENDING_CONFIRMATION ||
                primaryOrder.status === OrderStatus.PROCESSING) && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-8 rounded-lg text-xs text-rose-600 hover:text-rose-700 cursor-pointer"
                  onClick={() => openCancelConfirm(primaryOrder.id)}
                >
                  <XCircle className="mr-1.5 h-3.5 w-3.5" />
                  {t('order.cancelOrder')}
                </Button>
              )}

              {/* ĐANG GIAO */}
              {primaryOrder.status === OrderStatus.PENDING_DELIVERY && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-8 rounded-lg text-xs cursor-pointer"
                  onClick={() =>
                    handleNavigate(
                      `${ROUTE_CONFIG.USER.ORDER.ORDER_LIST}/${primaryOrder.id}`,
                    )
                  }
                >
                  {t('order.trackOrder')}
                </Button>
              )}

              {/* ĐÃ GIAO */}
              {primaryOrder.status === OrderStatus.DELIVERED && (
                <Button
                  type="button"
                  size="sm"
                  className="h-8 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs cursor-pointer"
                  onClick={() =>
                    handleConfirnReceived(
                      primaryOrder?.items?.[0]?.orderId ?? primaryOrder.id,
                    )
                  }
                >
                  <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />
                  {t('order.received')}
                </Button>
              )}

              {/* ĐÃ NHẬN — CHƯA ĐÁNH GIÁ */}
              {primaryOrder.status === OrderStatus.RECEIVED &&
                !primaryOrder.isReviewed && (
                  <Button
                    type="button"
                    size="sm"
                    className="h-8 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs cursor-pointer"
                    onClick={() =>
                      handleProductRating(
                        primaryOrder?.items?.[0]?.orderId ?? primaryOrder.id,
                      )
                    }
                  >
                    <Star className="mr-1.5 h-3.5 w-3.5" />
                    {t('order.rate')}
                  </Button>
                )}

              {/* ĐÃ HỦY / HOÀN TRẢ / ĐÃ ĐÁNH GIÁ */}
              {(primaryOrder.status === OrderStatus.CANCELLED ||
                primaryOrder.status === OrderStatus.RETURNED ||
                (primaryOrder.status === OrderStatus.RECEIVED &&
                  primaryOrder.isReviewed)) && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-8 rounded-lg text-xs cursor-pointer"
                  onClick={() => handleNavigate('/product')}
                >
                  <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
                  {t('order.buyAgain')}
                </Button>
              )}

              {/* Chat Seller */}
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-8 rounded-lg text-xs text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <MessageCircle className="mr-1.5 h-3.5 w-3.5" />
                {t('order.contactSeller')}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
});

export default OrderCard;
