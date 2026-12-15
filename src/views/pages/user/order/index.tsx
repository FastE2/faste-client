'use client';

import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { RefreshCw, Search, ShoppingBag, X } from 'lucide-react';
import {
  getAllOrdersByUser,
  updateOrderStatus,
} from '@/services/order.service';
import { PaymentMethods } from '@/enums';

import ProductRatingForm from './partials/ProductRatingForm';
import OrderList from './partials/OrderList';
import AlertConfirm from '@/components/AlertConfirm';
import { toastify } from '@/components/ToastNotification';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';
import { useTranslation } from 'react-i18next';
import { OrderStatus } from '@/types/order';

type PaymentFieldType = {
  id: number;
  orderId: number;
  transactionId: number | null;
  amount: number;
  status: string;
  createdAt: string;
  updatedAt: string;
  userId: number;
};

type ShopFieldType = {
  name: string;
  slug: string;
};

type OrderDataType = {
  id: number;
  userId: number;
  status: string;
  shopId: number;
  addressShipId: number;
  paymentMethod: PaymentMethods;
  paymentId: number;
  Shop: ShopFieldType;
  Payment: PaymentFieldType;
  items: any[];
  [key: string]: any;
};

function groupOrdersForUI(orders: OrderDataType[]) {
  const groups = orders.reduce(
    (acc, order) => {
      const transactionId = order.Payment?.transactionId;
      const isPending = order.status === 'PENDING_PAYMENT';
      const paymentStatus = order.Payment?.status;
      const paymentMethod = order.paymentMethod !== 'COD';

      if (
        transactionId &&
        isPending &&
        paymentStatus === 'PENDING' &&
        paymentMethod
      ) {
        if (!acc[`tx-${transactionId}`]) {
          acc[`tx-${transactionId}`] = {
            transactionId,
            paymentStatus,
            orders: [],
            totalAmount: 0,
            createdAt: order.Payment.createdAt,
          };
        }
        acc[`tx-${transactionId}`].orders.push(order);
        acc[`tx-${transactionId}`].totalAmount += order.Payment.amount || 0;
      } else {
        acc[`order-${order.id}`] = {
          transactionId: null,
          paymentStatus,
          orders: [order],
          totalAmount: order.Payment?.amount || 0,
          createdAt: order.Payment?.createdAt,
        };
      }

      return acc;
    },
    {} as Record<string, any>,
  );

  return Object.values(groups);
}

export default function OrdersPage() {
  const { t } = useTranslation();
  const searchParams = useSearchParams();
  const page = Number(searchParams.get('page')) || 1;
  const limit = Number(searchParams.get('limit')) || 10;
  const [totalItem, setTotalItem] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');

  const tabs: { value: OrderStatus | ''; label: string }[] = [
    { value: '', label: t('order.tabs.all') },
    { value: 'PENDING_PAYMENT', label: 'Chờ thanh toán' },
    { value: 'PENDING_CONFIRMATION', label: t('order.tabs.pending') },
    { value: 'PENDING_DELIVERY', label: t('order.tabs.shipping') },
    { value: 'DELIVERED', label: t('order.tabs.receive') },
    { value: 'RECEIVED', label: t('order.tabs.completed') },
    { value: 'CANCELLED', label: t('order.tabs.cancelled') },
    { value: 'RETURNED', label: t('order.tabs.returns') },
  ];

  const [activeTab, setActiveTab] = useState<OrderStatus | ''>('');
  const [orders, setOrders] = useState<any[] | null>(null);
  const [isOpenForm, setIsOpenForm] = useState<boolean>(false);
  const [isOpenAlertConfirm, setIsOpenAlertConfirm] = useState<boolean>(false);
  const [selectOrder, setSelectOrder] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchDataOrders = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await getAllOrdersByUser({
        page,
        limit,
        status: activeTab || undefined,
      });
      setOrders(groupOrdersForUI(res?.data?.data || []));
      setTotalItem(res?.data?.totalItem || 0);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }, [activeTab, page, limit]);

  useEffect(() => {
    fetchDataOrders();
  }, [fetchDataOrders]);

  const filteredOrders = useMemo(() => {
    if (!orders) return null;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return orders;

    return orders.filter((group: any) =>
      group.orders.some((od: any) => {
        const matchId = String(od.id).includes(q);
        const matchShop = od.Shop?.name?.toLowerCase().includes(q);
        const matchProduct = od.items?.some((item: any) =>
          item.productName?.toLowerCase().includes(q),
        );
        return matchId || matchShop || matchProduct;
      }),
    );
  }, [orders, searchQuery]);

  const handleProductRating = useCallback((id: number) => {
    setSelectOrder(id);
    setIsOpenForm(true);
  }, []);

  const handleConfirnReceived = useCallback((id: number) => {
    setSelectOrder(id);
    setIsOpenAlertConfirm(true);
  }, []);

  const handleSubmitReceived = useCallback(async () => {
    setIsLoading(true);
    const res = await updateOrderStatus(Number(selectOrder), {
      status: 'RECEIVED',
    });
    if (res.status === 'success') {
      toastify.success(t('order.updateSuccess'));
      fetchDataOrders();
    } else {
      toastify.error(t('order.updateFailed'));
    }
    setIsLoading(false);
  }, [selectOrder, t, fetchDataOrders]);

  const handleCloseForm = useCallback(() => {
    setSelectOrder(null);
    setIsOpenForm(false);
  }, []);

  const handleCloseAlertConfirm = useCallback(() => {
    setSelectOrder(null);
    setIsOpenAlertConfirm(false);
  }, []);

  return (
    <main className="space-y-5">
      <Suspense fallback={<LoadingSpinner />}>
        <ProductRatingForm
          id={selectOrder}
          open={isOpenForm}
          onClose={handleCloseForm}
        />
      </Suspense>
      <Suspense fallback={<LoadingSpinner />}>
        <AlertConfirm
          open={isOpenAlertConfirm}
          onClose={handleCloseAlertConfirm}
          onConfirm={handleSubmitReceived}
          description={t('order.confirmReceivedDescription')}
        />
      </Suspense>

      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-rose-600" />
            {t('userMenu.myOrders', 'Đơn hàng của tôi')}
            {!isLoading && (
              <Badge variant="secondary" className="text-xs font-medium">
                {totalItem}
              </Badge>
            )}
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Theo dõi trạng thái vận chuyển, thanh toán và đánh giá đơn hàng.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={fetchDataOrders}
          disabled={isLoading}
          className="rounded-xl cursor-pointer"
        >
          <RefreshCw
            className={`mr-1.5 h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`}
          />
          Tải lại
        </Button>
      </div>

      {/* Tabs + Search Card */}
      <div className="rounded-2xl border border-border/70 bg-card shadow-xs overflow-hidden">
        <Tabs
          value={activeTab}
          onValueChange={(v) => setActiveTab(v as OrderStatus | '')}
          className="w-full"
        >
          <TabsList className="w-full justify-start bg-transparent border-b border-border/60 rounded-none h-auto p-0 gap-0 overflow-x-auto overflow-y-hidden hide-scrollbar">
            {tabs.map((tab) => (
              <TabsTrigger
                key={tab.value || 'ALL'}
                value={tab.value}
                className="rounded-none border-0 border-b-2 border-transparent data-[state=active]:border-rose-600 data-[state=active]:shadow-none data-[state=active]:text-rose-600 text-muted-foreground hover:text-foreground px-4 py-3 font-medium text-xs sm:text-sm whitespace-nowrap cursor-pointer"
              >
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="p-3.5 bg-muted/20">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              type="text"
              placeholder={t('order.searchPlaceholder')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-9 bg-background border-border/70 rounded-xl text-sm"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Xóa tìm kiếm"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Orders List */}
      <OrderList
        orders={filteredOrders}
        isLoading={isLoading}
        page={page}
        limit={limit}
        totalItem={totalItem}
        handleProductRating={handleProductRating}
        handleConfirnReceived={handleConfirnReceived}
        onOrderUpdated={fetchDataOrders}
      />
    </main>
  );
}
