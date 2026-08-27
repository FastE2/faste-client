'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, Package, MapPin, CreditCard, Receipt } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { getDetailOrderById } from '@/services/order.service';
import { OrderStatus } from '@/enums';
import { formatCurrencyWithExchange } from '@/utils';
import Image from 'next/image';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';

export default function OrderDetailPage({ id }: { id: number }) {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const [order, setOrder] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const res = await getDetailOrderById(id);
        if (res && res.data) {
          setOrder(res.data);
        } else if (res) {
          setOrder(res);
        }
      } catch (error) {
        console.error('Error fetching order detail', error);
      } finally {
        setIsLoading(false);
      }
    };
    if (id) {
      fetchDetail();
    }
  }, [id]);

  const ORDER_STATUS_META: Record<string, { label: string; color: string }> = {
    PENDING_CONFIRMATION: { label: t('order.status.pendingConfirmation'), color: 'text-gray-600' },
    PROCESSING: { label: t('order.status.processing'), color: 'text-sky-600' },
    PENDING_PAYMENT: { label: t('order.status.pendingPayment'), color: 'text-yellow-600' },
    PENDING_PICKUP: { label: t('order.status.pendingPickup'), color: 'text-blue-600' },
    PENDING_DELIVERY: { label: t('order.status.pendingDelivery'), color: 'text-indigo-600' },
    DELIVERED: { label: t('order.status.delivered'), color: 'text-green-600' },
    RECEIVED: { label: t('order.status.delivered'), color: 'text-green-600' },
    RETURNED: { label: t('order.status.returned'), color: 'text-rose-600' },
    CANCELLED: { label: t('order.status.cancelled'), color: 'text-orange-600' },
  };

  const getOrderStatusMeta = (status: string) => {
    return ORDER_STATUS_META[status] ?? { label: status, color: 'text-gray-600' };
  };

  if (isLoading) return <LoadingSpinner />;

  if (!order) {
    return (
      <div className="py-12 text-center">
        <p className="text-muted-foreground">{t('order.notFound', 'Order not found')}</p>
        <Button variant="outline" className="mt-4" onClick={() => router.back()}>
          {t('common.goBack', 'Go Back')}
        </Button>
      </div>
    );
  }

  const statusMeta = getOrderStatusMeta(order.status);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ChevronLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-xl font-bold text-foreground">
          {t('order.detailTitle', 'Chi tiết đơn hàng')} #{order.id}
        </h1>
        <div className={`ml-auto font-medium ${statusMeta.color}`}>
          {statusMeta.label}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center gap-2 pb-2">
              <Package className="w-5 h-5 text-muted-foreground" />
              <CardTitle className="text-base">{t('order.itemsTitle', 'Sản phẩm')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {order.items?.map((item: any) => (
                <div key={item.id} className="flex gap-4">
                  <div className="w-20 h-20 flex-shrink-0 bg-muted rounded-md overflow-hidden relative">
                    <Image
                      src={item.image || '/placeholder.svg'}
                      alt={item.productName}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-sm line-clamp-2">{item.productName}</h3>
                    {item.skuAttributes && Object.keys(item.skuAttributes).map((key) => (
                      <p key={key} className="text-xs text-muted-foreground mt-1">
                        {key}: {item.skuAttributes[key]}
                      </p>
                    ))}
                    <div className="flex items-center justify-between mt-2">
                      <p className="text-xs text-muted-foreground">x{item.quantity}</p>
                      <p className="font-medium text-sm text-destructive">
                        {formatCurrencyWithExchange(Number(item.skuPrice), {
                          language: i18n.language as 'vi' | 'en' | 'cn' | 'kr',
                        })}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center gap-2 pb-2">
              <Receipt className="w-5 h-5 text-muted-foreground" />
              <CardTitle className="text-base">{t('order.summaryTitle', 'Tổng quan')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">{t('order.totalPrice', 'Tổng tiền hàng')}</span>
                <span>
                  {formatCurrencyWithExchange(
                    order.items?.reduce((acc: number, item: any) => acc + item.skuPrice * item.quantity, 0) || 0,
                    { language: i18n.language as 'vi' | 'en' | 'cn' | 'kr' }
                  )}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">{t('order.shippingFee', 'Phí vận chuyển')}</span>
                <span>
                  {formatCurrencyWithExchange(0, { language: i18n.language as 'vi' | 'en' | 'cn' | 'kr' })}
                </span>
              </div>
              <Separator />
              <div className="flex justify-between font-medium">
                <span>{t('order.totalAmountLabel', 'Thành tiền')}</span>
                <span className="text-destructive text-lg">
                  {formatCurrencyWithExchange(order.Payment?.amount || 0, {
                    language: i18n.language as 'vi' | 'en' | 'cn' | 'kr'
                  })}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center gap-2 pb-2">
              <CreditCard className="w-5 h-5 text-muted-foreground" />
              <CardTitle className="text-base">{t('order.paymentMethod', 'Phương thức thanh toán')}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm font-medium">{order.paymentMethod}</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
