'use client';

import { memo } from 'react';
import Link from 'next/link';
import { PackageOpen, ShoppingBag } from 'lucide-react';
import OrderCard from './order-card';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PaginationWithLinks } from '@/components/pagination-table';
import { useTranslation } from 'react-i18next';
import OrderCardSkeleton from './OrderCardSkeleton';

interface OrderListProps {
  orders: any;
  isLoading: boolean;
  page: number;
  limit: number;
  totalItem: number;
  handleProductRating: (id: number) => void;
  handleConfirnReceived: (id: number) => void;
  onOrderUpdated?: () => void;
}

function EmptyOrder() {
  const { t } = useTranslation();
  return (
    <Card className="rounded-2xl border-dashed border-border/80 bg-card/60 py-14 px-6 text-center flex flex-col items-center gap-3 shadow-none">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
        <PackageOpen className="h-7 w-7" />
      </div>
      <div className="space-y-1">
        <p className="text-base font-semibold text-foreground">
          {t('order.empty')}
        </p>
        <p className="text-xs text-muted-foreground max-w-sm">
          Bạn chưa có đơn hàng nào ở trạng thái này. Khám phá hàng nghìn sản
          phẩm ưu đãi ngay!
        </p>
      </div>
      <Button asChild size="sm" className="mt-2 rounded-full px-6 bg-rose-600 hover:bg-rose-700 text-white">
        <Link href="/product">
          <ShoppingBag className="mr-1.5 h-4 w-4" />
          {t('order.goShopping')}
        </Link>
      </Button>
    </Card>
  );
}

const OrderList = memo(function OrderList({
  orders,
  isLoading,
  page,
  limit,
  totalItem,
  handleProductRating,
  handleConfirnReceived,
  onOrderUpdated,
}: OrderListProps) {
  return (
    <div className="space-y-4">
      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <OrderCardSkeleton key={i} />
          ))}
        </div>
      ) : !orders || orders.length === 0 ? (
        <EmptyOrder />
      ) : (
        <div className="space-y-4">
          {orders.map((order: any) => (
            <OrderCard
              key={`${order.transactionId}-${order.orders[0]?.id}`}
              order={order}
              handleProductRating={handleProductRating}
              handleConfirnReceived={handleConfirnReceived}
              onOrderUpdated={onOrderUpdated}
            />
          ))}
        </div>
      )}

      {!isLoading && totalItem > 0 && (
        <div className="pt-2 flex w-full justify-center">
          <PaginationWithLinks
            page={page}
            pageSize={limit}
            totalCount={totalItem}
            pageSizeSelectOptions={{
              pageSizeOptions: [10, 20, 50],
              pageSizeSearchParam: 'limit',
            }}
          />
        </div>
      )}
    </div>
  );
});

export default OrderList;
