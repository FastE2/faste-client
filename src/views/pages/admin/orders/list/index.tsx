'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import dayjs from 'dayjs';
import Image from 'next/image';
import { Icon } from '@iconify/react';
import {
  MoreHorizontal,
  Trash2,
  CheckCircle,
  Truck,
  XCircle,
  Eye,
  RefreshCw,
  SlidersHorizontal,
  RotateCcw,
  Store,
  User,
  Phone,
  MapPin,
  CreditCard,
  Calendar,
  Package,
  ChevronLeft,
  ChevronRight,
  CornerUpLeft,
  PackageCheck,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { toastify } from '@/components/ToastNotification';
import AlertConfirm from '@/components/AlertConfirm';
import {
  deleteAdminOrder,
  getAdminOrders,
  TAdminOrderStatus,
  updateAdminOrderStatus,
} from '@/services/admin-order.service';
import { formatCurrency } from '@/helpers/currency';

const TAB_OPTIONS: { value: string; label: string }[] = [
  { value: 'ALL', label: 'Tất cả' },
  { value: 'PENDING_PAYMENT', label: 'Chờ thanh toán' },
  { value: 'PENDING_PICKUP', label: 'Chờ lấy hàng' },
  { value: 'PENDING_DELIVERY', label: 'Đang giao' },
  { value: 'DELIVERED', label: 'Đã giao' },
  { value: 'RETURNED', label: 'Hoàn trả' },
  { value: 'CANCELLED', label: 'Đã hủy' },
];

const STATUS_BADGE: Record<string, { label: string; className: string }> = {
  PENDING_PAYMENT: {
    label: 'Chờ thanh toán',
    className:
      'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-200',
  },
  PENDING_PICKUP: {
    label: 'Chờ lấy hàng',
    className:
      'bg-sky-500/15 text-sky-700 dark:text-sky-400 border-sky-200',
  },
  PENDING_DELIVERY: {
    label: 'Đang giao',
    className:
      'bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 border-indigo-200',
  },
  DELIVERED: {
    label: 'Đã giao',
    className:
      'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-200',
  },
  RETURNED: {
    label: 'Hoàn trả',
    className:
      'bg-orange-500/15 text-orange-700 dark:text-orange-400 border-orange-200',
  },
  CANCELLED: {
    label: 'Đã hủy',
    className:
      'bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-200',
  },
};

const PAYMENT_STATUS_BADGE: Record<
  string,
  { label: string; className: string }
> = {
  PAID: {
    label: 'Đã thanh toán',
    className: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400',
  },
  SUCCESS: {
    label: 'Đã thanh toán',
    className: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400',
  },
  PENDING: {
    label: 'Chờ thanh toán',
    className: 'bg-amber-500/15 text-amber-700 dark:text-amber-400',
  },
  FAILED: {
    label: 'Thất bại',
    className: 'bg-rose-500/15 text-rose-700 dark:text-rose-400',
  },
  REFUNDED: {
    label: 'Đã hoàn tiền',
    className: 'bg-purple-500/15 text-purple-700 dark:text-purple-400',
  },
};

const PAYMENT_METHOD_LABELS: Record<string, string> = {
  COD: 'COD (Tiền mặt)',
  SEPAY: 'SePay / QR',
  WEB3: 'Web3 / Crypto',
  BANK_TRANSFER: 'Chuyển khoản',
  CREDIT_CARD: 'Thẻ tín dụng',
  E_WALLET: 'Ví điện tử',
  VNPAY: 'VNPay',
};

type SortOption =
  | 'NEWEST'
  | 'OLDEST'
  | 'TOTAL_DESC'
  | 'TOTAL_ASC'
  | 'ITEMS_DESC';

// Safe accessors supporting both camelCase and Prisma PascalCase response shapes
function getOrderShop(order: any) {
  const shop = order?.shop || order?.Shop;
  return {
    id: shop?.id ?? order?.shopId,
    name:
      shop?.name ||
      (order?.shopId ? `Shop #${order.shopId}` : 'Không xác định'),
    slug: shop?.slug,
  };
}

function getOrderReceiver(order: any) {
  const receiver = order?.receiver || order?.addressShip;
  const user = order?.user || order?.User;
  const addressParts = [
    receiver?.address,
    receiver?.ward,
    receiver?.district,
    receiver?.city,
  ].filter(Boolean);

  return {
    name:
      receiver?.fullName ||
      receiver?.name ||
      user?.name ||
      (order?.userId ? `User #${order.userId}` : '—'),
    phone: receiver?.phone || user?.phoneNumber || '',
    address: addressParts.join(', '),
  };
}

function getOrderPayment(order: any) {
  const payment = order?.payment || order?.Payment;
  return {
    method: order?.paymentMethod || payment?.method || '',
    status: payment?.status ? String(payment.status).toUpperCase() : '',
    amount: payment?.amount,
    transactionId: payment?.transactionId,
    paidAt: payment?.paidAt,
  };
}

function getOrderTotal(order: any): number {
  const payment = order?.payment || order?.Payment;
  if (typeof order?.totalAmount === 'number') return order.totalAmount;
  if (typeof payment?.amount === 'number' && payment.amount > 0) {
    return payment.amount;
  }
  return (
    order?.items?.reduce(
      (sum: number, item: any) =>
        sum + Number(item.skuPrice ?? item.price ?? 0) * Number(item.quantity ?? 1),
      0,
    ) ?? 0
  );
}

function getOrderTotalQty(order: any): number {
  return (
    order?.items?.reduce(
      (sum: number, item: any) => sum + Number(item.quantity ?? 1),
      0,
    ) ?? 0
  );
}

function formatSkuAttributes(item: any): string {
  if (item?.skuValue) return String(item.skuValue);
  if (item?.skuAttributes && typeof item.skuAttributes === 'object') {
    return Object.entries(item.skuAttributes)
      .map(([k, v]) => `${k}: ${v}`)
      .join(' · ');
  }
  return '';
}

export default function AdminOrderListPage() {
  const [selectedTab, setSelectedTab] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedShop, setSelectedShop] = useState<string>('ALL');
  const [selectedPaymentMethod, setSelectedPaymentMethod] =
    useState<string>('ALL');
  const [selectedPaymentStatus, setSelectedPaymentStatus] =
    useState<string>('ALL');
  const [minAmount, setMinAmount] = useState<string>('');
  const [maxAmount, setMaxAmount] = useState<string>('');
  const [fromDate, setFromDate] = useState<string>('');
  const [toDate, setToDate] = useState<string>('');
  const [sortBy, setSortBy] = useState<SortOption>('NEWEST');

  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [ordersData, setOrdersData] = useState<any[]>([]);
  const [totalItems, setTotalItems] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState<boolean>(false);
  const [orderToDelete, setOrderToDelete] = useState<number | null>(null);
  const [detailOrder, setDetailOrder] = useState<any | null>(null);

  const fetchOrders = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await getAdminOrders({
        page: currentPage,
        limit: pageSize,
        ...(selectedTab !== 'ALL' ? { status: selectedTab } : {}),
      });
      const payload = res?.data ?? res;
      const list = Array.isArray(payload?.data)
        ? payload.data
        : Array.isArray(payload)
          ? payload
          : [];
      setOrdersData(list);
      setTotalItems(
        payload?.totalItems ??
          payload?.totalItem ??
          payload?.total ??
          list.length,
      );
    } catch (error) {
      console.error(error);
      toastify.error('Lỗi', 'Không thể tải danh sách đơn hàng');
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, pageSize, selectedTab]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // Dynamic options & KPI metrics from current dataset
  const { shopOptions, paymentMethodOptions, kpi } = useMemo(() => {
    const shopMap = new Map<string, string>();
    const methodSet = new Set<string>(['COD', 'SEPAY', 'WEB3', 'BANK_TRANSFER']);

    let revenue = 0;
    let pendingCount = 0;
    let shippingCount = 0;
    let deliveredCount = 0;
    let cancelledCount = 0;

    for (const o of ordersData) {
      const shop = getOrderShop(o);
      if (shop.id != null) shopMap.set(String(shop.id), shop.name);

      const payment = getOrderPayment(o);
      if (payment.method) methodSet.add(String(payment.method).toUpperCase());

      const total = getOrderTotal(o);
      if (o.status !== 'CANCELLED' && o.status !== 'RETURNED') {
        revenue += total;
      }
      if (o.status === 'PENDING_PAYMENT' || o.status === 'PENDING_PICKUP') {
        pendingCount += 1;
      } else if (o.status === 'PENDING_DELIVERY') {
        shippingCount += 1;
      } else if (o.status === 'DELIVERED') {
        deliveredCount += 1;
      } else if (o.status === 'CANCELLED' || o.status === 'RETURNED') {
        cancelledCount += 1;
      }
    }

    return {
      shopOptions: Array.from(shopMap.entries()).sort((a, b) =>
        a[1].localeCompare(b[1]),
      ),
      paymentMethodOptions: Array.from(methodSet),
      kpi: {
        revenue,
        pendingCount,
        shippingCount,
        deliveredCount,
        cancelledCount,
      },
    };
  }, [ordersData]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedShop !== 'ALL' ||
    selectedPaymentMethod !== 'ALL' ||
    selectedPaymentStatus !== 'ALL' ||
    minAmount.trim() !== '' ||
    maxAmount.trim() !== '' ||
    fromDate !== '' ||
    toDate !== '' ||
    sortBy !== 'NEWEST';

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedShop('ALL');
    setSelectedPaymentMethod('ALL');
    setSelectedPaymentStatus('ALL');
    setMinAmount('');
    setMaxAmount('');
    setFromDate('');
    setToDate('');
    setSortBy('NEWEST');
  };

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const minVal = minAmount.trim() !== '' ? Number(minAmount) : null;
    const maxVal = maxAmount.trim() !== '' ? Number(maxAmount) : null;
    const fromTs = fromDate ? dayjs(fromDate).startOf('day').valueOf() : null;
    const toTs = toDate ? dayjs(toDate).endOf('day').valueOf() : null;

    const list = ordersData.filter((o) => {
      const shop = getOrderShop(o);
      const receiver = getOrderReceiver(o);
      const payment = getOrderPayment(o);
      const total = getOrderTotal(o);

      if (q) {
        const matchId = String(o.id).includes(q);
        const matchShop = shop.name.toLowerCase().includes(q);
        const matchReceiver =
          receiver.name.toLowerCase().includes(q) ||
          receiver.phone.toLowerCase().includes(q) ||
          receiver.address.toLowerCase().includes(q);
        const matchTx = String(payment.transactionId || '')
          .toLowerCase()
          .includes(q);
        const matchItem = o.items?.some((item: any) =>
          String(item.productName || '')
            .toLowerCase()
            .includes(q),
        );
        if (
          !matchId &&
          !matchShop &&
          !matchReceiver &&
          !matchTx &&
          !matchItem
        ) {
          return false;
        }
      }

      if (selectedShop !== 'ALL' && String(shop.id ?? '') !== selectedShop) {
        return false;
      }

      if (
        selectedPaymentMethod !== 'ALL' &&
        String(payment.method).toUpperCase() !== selectedPaymentMethod
      ) {
        return false;
      }

      if (selectedPaymentStatus !== 'ALL') {
        const normalizedStatus =
          payment.status === 'SUCCESS' ? 'PAID' : payment.status;
        if (normalizedStatus !== selectedPaymentStatus) return false;
      }

      if (minVal !== null && !Number.isNaN(minVal) && total < minVal) {
        return false;
      }
      if (maxVal !== null && !Number.isNaN(maxVal) && total > maxVal) {
        return false;
      }

      if (fromTs !== null || toTs !== null) {
        const createdTs = o.createdAt ? dayjs(o.createdAt).valueOf() : 0;
        if (fromTs !== null && createdTs < fromTs) return false;
        if (toTs !== null && createdTs > toTs) return false;
      }

      return true;
    });

    list.sort((a, b) => {
      switch (sortBy) {
        case 'NEWEST':
          return (
            new Date(b.createdAt || 0).getTime() -
            new Date(a.createdAt || 0).getTime()
          );
        case 'OLDEST':
          return (
            new Date(a.createdAt || 0).getTime() -
            new Date(b.createdAt || 0).getTime()
          );
        case 'TOTAL_DESC':
          return getOrderTotal(b) - getOrderTotal(a);
        case 'TOTAL_ASC':
          return getOrderTotal(a) - getOrderTotal(b);
        case 'ITEMS_DESC':
          return getOrderTotalQty(b) - getOrderTotalQty(a);
        default:
          return 0;
      }
    });

    return list;
  }, [
    ordersData,
    searchQuery,
    selectedShop,
    selectedPaymentMethod,
    selectedPaymentStatus,
    minAmount,
    maxAmount,
    fromDate,
    toDate,
    sortBy,
  ]);

  const handleStatusChange = async (id: number, status: TAdminOrderStatus) => {
    setUpdatingId(id);
    try {
      await updateAdminOrderStatus(id, status);
      toastify.success('Thành công', 'Cập nhật trạng thái đơn hàng thành công');
      setDetailOrder((prev: any) =>
        prev && prev.id === id ? { ...prev, status } : prev,
      );
      fetchOrders();
    } catch (error) {
      console.error(error);
      toastify.error('Lỗi', 'Không thể cập nhật trạng thái đơn hàng');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeleteOrder = async () => {
    if (!orderToDelete) return;
    try {
      await deleteAdminOrder(orderToDelete);
      toastify.success('Thành công', 'Đã xóa đơn hàng');
      if (detailOrder?.id === orderToDelete) setDetailOrder(null);
      setDeleteConfirmOpen(false);
      setOrderToDelete(null);
      fetchOrders();
    } catch (error) {
      console.error(error);
      toastify.error('Lỗi', 'Không thể xóa đơn hàng');
    }
  };

  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const startItem = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);

  const renderStatusBadge = (status: string) => {
    const badge = STATUS_BADGE[status] ?? {
      label: status,
      className: 'bg-muted text-foreground',
    };
    return (
      <Badge className={badge.className} variant="secondary">
        {badge.label}
      </Badge>
    );
  };

  const renderPaymentBadge = (status: string) => {
    if (!status) return null;
    const badge = PAYMENT_STATUS_BADGE[status] ?? {
      label: status,
      className: 'bg-muted text-muted-foreground',
    };
    return (
      <Badge className={`${badge.className} text-[10px] px-1.5 py-0`} variant="secondary">
        {badge.label}
      </Badge>
    );
  };

  return (
    <div className="container mx-auto p-4 md:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Icon icon="ph:shopping-bag-open" className="text-3xl text-primary" />
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
              Quản lý đơn hàng
            </h1>
            <p className="text-sm text-muted-foreground">
              Theo dõi đơn hàng toàn sàn, thông tin giao nhận, thanh toán và cập nhật trạng thái.
            </p>
          </div>
        </div>
        <Button variant="outline" onClick={fetchOrders} disabled={isLoading}>
          <RefreshCw
            className={`mr-2 h-4 w-4 ${isLoading ? 'animate-spin' : ''}`}
          />
          Tải lại
        </Button>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-6">
        <Card className="shadow-none">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Tổng đơn hàng</p>
            {isLoading ? (
              <Skeleton className="mt-2 h-7 w-16" />
            ) : (
              <p className="mt-1 text-2xl font-bold">{totalItems}</p>
            )}
          </CardContent>
        </Card>
        <Card className="shadow-none col-span-2 lg:col-span-1 border-primary/20">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">
              Giá trị trang này
            </p>
            {isLoading ? (
              <Skeleton className="mt-2 h-7 w-28" />
            ) : (
              <p className="mt-1 text-lg font-bold text-primary truncate">
                {formatCurrency(kpi.revenue)}
              </p>
            )}
          </CardContent>
        </Card>
        <Card className="shadow-none border-amber-200/70 dark:border-amber-900/50">
          <CardContent className="p-4">
            <p className="text-xs text-amber-700 dark:text-amber-400">
              Chờ xử lý
            </p>
            {isLoading ? (
              <Skeleton className="mt-2 h-7 w-12" />
            ) : (
              <p className="mt-1 text-2xl font-bold text-amber-700 dark:text-amber-400">
                {kpi.pendingCount}
              </p>
            )}
          </CardContent>
        </Card>
        <Card className="shadow-none border-indigo-200/70 dark:border-indigo-900/50">
          <CardContent className="p-4">
            <p className="text-xs text-indigo-700 dark:text-indigo-400">
              Đang giao
            </p>
            {isLoading ? (
              <Skeleton className="mt-2 h-7 w-12" />
            ) : (
              <p className="mt-1 text-2xl font-bold text-indigo-700 dark:text-indigo-400">
                {kpi.shippingCount}
              </p>
            )}
          </CardContent>
        </Card>
        <Card className="shadow-none border-emerald-200/70 dark:border-emerald-900/50">
          <CardContent className="p-4">
            <p className="text-xs text-emerald-700 dark:text-emerald-400">
              Đã giao
            </p>
            {isLoading ? (
              <Skeleton className="mt-2 h-7 w-12" />
            ) : (
              <p className="mt-1 text-2xl font-bold text-emerald-700 dark:text-emerald-400">
                {kpi.deliveredCount}
              </p>
            )}
          </CardContent>
        </Card>
        <Card className="shadow-none border-rose-200/70 dark:border-rose-900/50">
          <CardContent className="p-4">
            <p className="text-xs text-rose-700 dark:text-rose-400">
              Hủy / Hoàn trả
            </p>
            {isLoading ? (
              <Skeleton className="mt-2 h-7 w-12" />
            ) : (
              <p className="mt-1 text-2xl font-bold text-rose-700 dark:text-rose-400">
                {kpi.cancelledCount}
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Filter & Sort Panel */}
      <Card className="shadow-none">
        <CardContent className="p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <SlidersHorizontal className="h-4 w-4 text-primary" />
              <span>Bộ lọc &amp; Sắp xếp</span>
              <Badge variant="secondary" className="font-normal">
                {filteredOrders.length} / {ordersData.length} đơn trên trang
              </Badge>
            </div>
            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={resetFilters}
                className="h-8 text-xs"
              >
                <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
                Xóa bộ lọc
              </Button>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {/* Search */}
            <div className="relative sm:col-span-2">
              <Icon
                icon="ph:magnifying-glass"
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-lg"
              />
              <Input
                placeholder="Tìm mã đơn, tên/SĐT người nhận, sản phẩm, shop, mã giao dịch..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>

            {/* Shop */}
            <Select value={selectedShop} onValueChange={setSelectedShop}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Tất cả gian hàng" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Tất cả gian hàng</SelectItem>
                {shopOptions.map(([id, name]) => (
                  <SelectItem key={id} value={id}>
                    {name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Payment Method */}
            <Select
              value={selectedPaymentMethod}
              onValueChange={setSelectedPaymentMethod}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Phương thức thanh toán" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Tất cả phương thức</SelectItem>
                {paymentMethodOptions.map((method) => (
                  <SelectItem key={method} value={method}>
                    {PAYMENT_METHOD_LABELS[method] || method}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Payment Status */}
            <Select
              value={selectedPaymentStatus}
              onValueChange={setSelectedPaymentStatus}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Trạng thái thanh toán" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Tất cả TT thanh toán</SelectItem>
                <SelectItem value="PAID">Đã thanh toán</SelectItem>
                <SelectItem value="PENDING">Chờ thanh toán</SelectItem>
                <SelectItem value="FAILED">Thất bại</SelectItem>
                <SelectItem value="REFUNDED">Đã hoàn tiền</SelectItem>
              </SelectContent>
            </Select>

            {/* Price range */}
            <div className="flex items-center gap-2">
              <Input
                type="number"
                min={0}
                placeholder="Tiền từ"
                value={minAmount}
                onChange={(e) => setMinAmount(e.target.value)}
              />
              <span className="text-muted-foreground text-xs">—</span>
              <Input
                type="number"
                min={0}
                placeholder="Tiền đến"
                value={maxAmount}
                onChange={(e) => setMaxAmount(e.target.value)}
              />
            </div>

            {/* Date range */}
            <div className="flex items-center gap-2">
              <Input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                title="Từ ngày"
              />
              <span className="text-muted-foreground text-xs">—</span>
              <Input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                title="Đến ngày"
              />
            </div>

            {/* Sort */}
            <Select
              value={sortBy}
              onValueChange={(v) => setSortBy(v as SortOption)}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Sắp xếp" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="NEWEST">Mới nhất</SelectItem>
                <SelectItem value="OLDEST">Cũ nhất</SelectItem>
                <SelectItem value="TOTAL_DESC">Tổng tiền: Cao → Thấp</SelectItem>
                <SelectItem value="TOTAL_ASC">Tổng tiền: Thấp → Cao</SelectItem>
                <SelectItem value="ITEMS_DESC">Số lượng SP nhiều nhất</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Status Tabs */}
      <Tabs
        value={selectedTab}
        onValueChange={(val) => {
          setSelectedTab(val);
          setCurrentPage(1);
        }}
      >
        <TabsList className="w-full flex-wrap h-auto justify-start gap-2 bg-card border p-1.5">
          {TAB_OPTIONS.map((tab) => (
            <TabsTrigger
              key={tab.value}
              value={tab.value}
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
            >
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {/* Desktop Table */}
      <div className="hidden lg:block rounded-lg border bg-card shadow-sm overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40">
              <TableHead className="w-[80px]">Mã đơn</TableHead>
              <TableHead className="min-w-[200px]">Người nhận</TableHead>
              <TableHead>Cửa hàng</TableHead>
              <TableHead className="min-w-[240px]">Sản phẩm</TableHead>
              <TableHead>Thanh toán</TableHead>
              <TableHead>Tổng tiền</TableHead>
              <TableHead>Trạng thái</TableHead>
              <TableHead>Ngày tạo</TableHead>
              <TableHead className="text-right">Thao tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 6 }).map((_, idx) => (
                <TableRow key={`order-skeleton-${idx}`}>
                  <TableCell>
                    <Skeleton className="h-4 w-12" />
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1.5">
                      <Skeleton className="h-4 w-28" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-24" />
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <Skeleton className="h-10 w-10 rounded-md shrink-0" />
                      <div className="space-y-1.5 flex-1">
                        <Skeleton className="h-3.5 w-36" />
                        <Skeleton className="h-3 w-20" />
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1.5">
                      <Skeleton className="h-3.5 w-20" />
                      <Skeleton className="h-4 w-24 rounded-full" />
                    </div>
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-20" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-5 w-24 rounded-full" />
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <Skeleton className="h-3.5 w-20" />
                      <Skeleton className="h-3 w-12" />
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <Skeleton className="ml-auto h-8 w-8 rounded-md" />
                  </TableCell>
                </TableRow>
              ))
            ) : filteredOrders.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={9}
                  className="text-center py-12 text-muted-foreground"
                >
                  Không có đơn hàng nào khớp bộ lọc
                </TableCell>
              </TableRow>
            ) : (
              filteredOrders.map((order) => {
                const shop = getOrderShop(order);
                const receiver = getOrderReceiver(order);
                const payment = getOrderPayment(order);
                const total = getOrderTotal(order);
                const totalQty = getOrderTotalQty(order);
                const firstItem = order.items?.[0];
                const extraItemsCount = Math.max(
                  0,
                  (order.items?.length ?? 0) - 1,
                );

                return (
                  <TableRow
                    key={order.id}
                    className="hover:bg-muted/30 transition-colors"
                  >
                    <TableCell>
                      <button
                        type="button"
                        onClick={() => setDetailOrder(order)}
                        className="font-mono font-semibold text-sm text-primary hover:underline cursor-pointer"
                      >
                        #{order.id}
                      </button>
                    </TableCell>

                    <TableCell>
                      <div className="flex flex-col gap-0.5 max-w-[210px]">
                        <span className="font-medium text-sm truncate">
                          {receiver.name}
                        </span>
                        {receiver.phone && (
                          <span className="text-xs text-muted-foreground inline-flex items-center gap-1">
                            <Phone className="h-3 w-3 shrink-0" />
                            {receiver.phone}
                          </span>
                        )}
                        {receiver.address && (
                          <span
                            className="text-[11px] text-muted-foreground truncate"
                            title={receiver.address}
                          >
                            {receiver.address}
                          </span>
                        )}
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="flex items-center gap-1.5 text-sm">
                        <Store className="h-3.5 w-3.5 text-primary shrink-0" />
                        <span className="font-medium truncate max-w-[140px]">
                          {shop.name}
                        </span>
                      </div>
                    </TableCell>

                    <TableCell>
                      {firstItem ? (
                        <div className="flex items-center gap-2.5 max-w-[260px]">
                          <div className="relative h-10 w-10 rounded-md border overflow-hidden shrink-0 bg-muted">
                            <Image
                              src={
                                firstItem.image || '/placeholder-product.png'
                              }
                              fill
                              alt={firstItem.productName || 'Product'}
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p
                              className="text-xs font-medium truncate"
                              title={firstItem.productName}
                            >
                              {firstItem.productName || 'Sản phẩm'}
                            </p>
                            <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground mt-0.5">
                              <span>SL: {totalQty}</span>
                              {extraItemsCount > 0 && (
                                <Badge
                                  variant="outline"
                                  className="text-[10px] px-1 py-0 font-normal"
                                >
                                  +{extraItemsCount} SP khác
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground">
                          0 sản phẩm
                        </span>
                      )}
                    </TableCell>

                    <TableCell>
                      <div className="flex flex-col gap-1 items-start">
                        <span className="text-xs font-medium">
                          {PAYMENT_METHOD_LABELS[
                            String(payment.method).toUpperCase()
                          ] ||
                            payment.method ||
                            '—'}
                        </span>
                        {renderPaymentBadge(payment.status)}
                      </div>
                    </TableCell>

                    <TableCell className="font-bold text-sm whitespace-nowrap">
                      {formatCurrency(total)}
                    </TableCell>

                    <TableCell>{renderStatusBadge(order.status)}</TableCell>

                    <TableCell className="whitespace-nowrap">
                      <div className="flex flex-col text-xs text-muted-foreground">
                        <span>
                          {order.createdAt
                            ? dayjs(order.createdAt).format('DD/MM/YYYY')
                            : '—'}
                        </span>
                        {order.createdAt && (
                          <span className="text-[11px] opacity-75">
                            {dayjs(order.createdAt).format('HH:mm')}
                          </span>
                        )}
                      </div>
                    </TableCell>

                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            disabled={updatingId === order.id}
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            className="cursor-pointer"
                            onClick={() => setDetailOrder(order)}
                          >
                            <Eye className="mr-2 h-4 w-4" /> Xem chi tiết
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="cursor-pointer"
                            onClick={() =>
                              handleStatusChange(order.id, 'PENDING_PICKUP')
                            }
                          >
                            <PackageCheck className="mr-2 h-4 w-4" /> Chuyển Chờ
                            lấy hàng
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="cursor-pointer"
                            onClick={() =>
                              handleStatusChange(order.id, 'PENDING_DELIVERY')
                            }
                          >
                            <Truck className="mr-2 h-4 w-4" /> Chuyển Đang giao
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="cursor-pointer text-emerald-600 focus:text-emerald-600"
                            onClick={() =>
                              handleStatusChange(order.id, 'DELIVERED')
                            }
                          >
                            <CheckCircle className="mr-2 h-4 w-4" /> Đánh dấu Đã
                            giao
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="cursor-pointer text-orange-600 focus:text-orange-600"
                            onClick={() =>
                              handleStatusChange(order.id, 'RETURNED')
                            }
                          >
                            <CornerUpLeft className="mr-2 h-4 w-4" /> Đánh dấu
                            Hoàn trả
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="cursor-pointer text-rose-600 focus:text-rose-600"
                            onClick={() =>
                              handleStatusChange(order.id, 'CANCELLED')
                            }
                          >
                            <XCircle className="mr-2 h-4 w-4" /> Hủy đơn
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="cursor-pointer text-destructive focus:text-destructive"
                            onClick={() => {
                              setOrderToDelete(order.id);
                              setDeleteConfirmOpen(true);
                            }}
                          >
                            <Trash2 className="mr-2 h-4 w-4" /> Xóa đơn
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Mobile Cards */}
      <div className="lg:hidden space-y-3">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, idx) => (
            <Card key={`order-mobile-skeleton-${idx}`} className="shadow-sm">
              <CardContent className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1.5">
                    <Skeleton className="h-4 w-16" />
                    <Skeleton className="h-3 w-28" />
                  </div>
                  <Skeleton className="h-5 w-24 rounded-full" />
                </div>
                <div className="space-y-1.5">
                  <Skeleton className="h-3.5 w-40" />
                  <Skeleton className="h-3.5 w-32" />
                </div>
                <div className="flex items-center justify-between pt-2 border-t">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-5 w-24" />
                </div>
              </CardContent>
            </Card>
          ))
        ) : filteredOrders.length === 0 ? (
          <Card>
            <CardContent className="py-10 text-center text-sm text-muted-foreground">
              Không có đơn hàng nào khớp bộ lọc
            </CardContent>
          </Card>
        ) : (
          filteredOrders.map((order) => {
            const shop = getOrderShop(order);
            const receiver = getOrderReceiver(order);
            const payment = getOrderPayment(order);
            const total = getOrderTotal(order);
            const totalQty = getOrderTotalQty(order);

            return (
              <Card key={order.id} className="shadow-sm overflow-hidden">
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-mono font-bold text-sm text-primary">
                        #{order.id}
                      </span>
                      <p className="text-[11px] text-muted-foreground">
                        {order.createdAt
                          ? dayjs(order.createdAt).format('DD/MM/YYYY HH:mm')
                          : '—'}
                      </p>
                    </div>
                    {renderStatusBadge(order.status)}
                  </div>

                  <div className="space-y-1 text-xs text-muted-foreground">
                    <p className="flex items-center gap-1.5 text-foreground font-medium">
                      <User className="h-3.5 w-3.5 text-muted-foreground" />
                      {receiver.name}
                      {receiver.phone && ` • ${receiver.phone}`}
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Store className="h-3.5 w-3.5 text-primary" />
                      {shop.name}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t text-xs">
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground">
                        {totalQty} SP
                      </span>
                      {payment.method && (
                        <Badge variant="outline" className="text-[10px]">
                          {payment.method}
                        </Badge>
                      )}
                      {renderPaymentBadge(payment.status)}
                    </div>
                    <span className="text-sm font-bold text-primary">
                      {formatCurrency(total)}
                    </span>
                  </div>
                </CardContent>
                <div className="grid grid-cols-2 border-t text-xs">
                  <Button
                    variant="ghost"
                    className="rounded-none border-r py-2 h-auto"
                    onClick={() => setDetailOrder(order)}
                  >
                    <Eye className="w-3.5 h-3.5 mr-1.5" /> Chi tiết
                  </Button>
                  <Button
                    variant="ghost"
                    className="rounded-none py-2 h-auto text-destructive"
                    onClick={() => {
                      setOrderToDelete(order.id);
                      setDeleteConfirmOpen(true);
                    }}
                  >
                    <Trash2 className="w-3.5 h-3.5 mr-1.5" /> Xóa
                  </Button>
                </div>
              </Card>
            );
          })
        )}
      </div>

      {/* Pagination */}
      {totalItems > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
          <p className="text-xs text-muted-foreground">
            Hiển thị <b>{startItem}</b>–<b>{endItem}</b> trong tổng số{' '}
            <b>{totalItems}</b> đơn hàng
          </p>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span>Hiển thị</span>
              <Select
                value={String(pageSize)}
                onValueChange={(v) => {
                  setPageSize(Number(v));
                  setCurrentPage(1);
                }}
              >
                <SelectTrigger className="h-8 w-[72px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="20">20</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                disabled={currentPage <= 1 || isLoading}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="px-2 text-xs font-medium">
                Trang {currentPage} / {totalPages}
              </span>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                disabled={currentPage >= totalPages || isLoading}
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Order Detail Dialog */}
      <Dialog
        open={!!detailOrder}
        onOpenChange={(open) => {
          if (!open) setDetailOrder(null);
        }}
      >
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          {detailOrder && (() => {
            const shop = getOrderShop(detailOrder);
            const receiver = getOrderReceiver(detailOrder);
            const payment = getOrderPayment(detailOrder);
            const total = getOrderTotal(detailOrder);

            return (
              <>
                <DialogHeader>
                  <div className="flex flex-wrap items-center gap-2">
                    <DialogTitle className="font-mono">
                      Đơn hàng #{detailOrder.id}
                    </DialogTitle>
                    {renderStatusBadge(detailOrder.status)}
                    {renderPaymentBadge(payment.status)}
                  </div>
                  <DialogDescription className="flex flex-wrap items-center gap-3 text-xs pt-1">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      Tạo lúc:{' '}
                      {detailOrder.createdAt
                        ? dayjs(detailOrder.createdAt).format(
                            'DD/MM/YYYY HH:mm:ss',
                          )
                        : '—'}
                    </span>
                    {detailOrder.updatedAt && (
                      <span>
                        • Cập nhật:{' '}
                        {dayjs(detailOrder.updatedAt).format(
                          'DD/MM/YYYY HH:mm',
                        )}
                      </span>
                    )}
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-5 pt-2">
                  {/* Info cards */}
                  <div className="grid gap-3 sm:grid-cols-2 text-sm">
                    <div className="rounded-lg border p-3.5 space-y-1.5">
                      <p className="text-xs font-semibold text-muted-foreground uppercase flex items-center gap-1.5">
                        <User className="h-3.5 w-3.5" /> Thông tin người nhận
                      </p>
                      <p className="font-semibold">{receiver.name}</p>
                      {receiver.phone && (
                        <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                          <Phone className="h-3.5 w-3.5" />
                          {receiver.phone}
                        </p>
                      )}
                      {receiver.address && (
                        <p className="text-xs text-muted-foreground flex items-start gap-1.5">
                          <MapPin className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                          <span>{receiver.address}</span>
                        </p>
                      )}
                    </div>

                    <div className="rounded-lg border p-3.5 space-y-1.5">
                      <p className="text-xs font-semibold text-muted-foreground uppercase flex items-center gap-1.5">
                        <CreditCard className="h-3.5 w-3.5" /> Gian hàng &amp;
                        Thanh toán
                      </p>
                      <p className="font-semibold flex items-center gap-1.5">
                        <Store className="h-3.5 w-3.5 text-primary" />
                        {shop.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Phương thức:{' '}
                        <b className="text-foreground">
                          {PAYMENT_METHOD_LABELS[
                            String(payment.method).toUpperCase()
                          ] ||
                            payment.method ||
                            '—'}
                        </b>
                      </p>
                      {payment.transactionId && (
                        <p className="text-xs text-muted-foreground font-mono">
                          Mã GD: {payment.transactionId}
                        </p>
                      )}
                      {payment.paidAt && (
                        <p className="text-xs text-muted-foreground">
                          Thanh toán lúc:{' '}
                          {dayjs(payment.paidAt).format('DD/MM/YYYY HH:mm')}
                        </p>
                      )}
                    </div>
                  </div>

                  {detailOrder.note && (
                    <div className="rounded-lg border bg-muted/30 p-3 text-xs">
                      <span className="font-semibold">Ghi chú: </span>
                      <span className="text-muted-foreground">
                        {detailOrder.note}
                      </span>
                    </div>
                  )}

                  {/* Items table */}
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-muted-foreground uppercase flex items-center gap-1.5">
                      <Package className="h-3.5 w-3.5" /> Sản phẩm trong đơn (
                      {detailOrder.items?.length ?? 0})
                    </p>
                    <div className="rounded-md border overflow-hidden">
                      <Table>
                        <TableHeader>
                          <TableRow className="bg-muted/40">
                            <TableHead>Sản phẩm</TableHead>
                            <TableHead className="text-right">Đơn giá</TableHead>
                            <TableHead className="text-center">SL</TableHead>
                            <TableHead className="text-right">
                              Thành tiền
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {(detailOrder.items || []).map(
                            (item: any, idx: number) => {
                              const price = Number(
                                item.skuPrice ?? item.price ?? 0,
                              );
                              const qty = Number(item.quantity ?? 1);
                              const attrs = formatSkuAttributes(item);

                              return (
                                <TableRow key={item.id ?? idx}>
                                  <TableCell>
                                    <div className="flex items-center gap-2.5">
                                      <div className="relative h-10 w-10 rounded border overflow-hidden shrink-0 bg-muted">
                                        <Image
                                          src={
                                            item.image ||
                                            '/placeholder-product.png'
                                          }
                                          fill
                                          alt={item.productName || 'Product'}
                                          className="object-cover"
                                        />
                                      </div>
                                      <div className="min-w-0">
                                        <p className="text-xs font-medium line-clamp-2">
                                          {item.productName || 'Sản phẩm'}
                                        </p>
                                        {attrs && (
                                          <p className="text-[11px] text-muted-foreground">
                                            {attrs}
                                          </p>
                                        )}
                                      </div>
                                    </div>
                                  </TableCell>
                                  <TableCell className="text-right text-xs whitespace-nowrap">
                                    {formatCurrency(price)}
                                  </TableCell>
                                  <TableCell className="text-center text-xs">
                                    x{qty}
                                  </TableCell>
                                  <TableCell className="text-right text-xs font-semibold whitespace-nowrap">
                                    {formatCurrency(price * qty)}
                                  </TableCell>
                                </TableRow>
                              );
                            },
                          )}
                        </TableBody>
                      </Table>
                    </div>

                    <div className="flex items-center justify-end gap-3 pt-2 text-sm">
                      <span className="text-muted-foreground">Tổng cộng:</span>
                      <span className="text-lg font-bold text-primary">
                        {formatCurrency(total)}
                      </span>
                    </div>
                  </div>

                  {/* Quick status update actions */}
                  <div className="flex flex-wrap justify-end gap-2 pt-3 border-t">
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={updatingId === detailOrder.id}
                      onClick={() =>
                        handleStatusChange(detailOrder.id, 'PENDING_DELIVERY')
                      }
                    >
                      <Truck className="mr-1.5 h-3.5 w-3.5" /> Đang giao
                    </Button>
                    <Button
                      size="sm"
                      disabled={updatingId === detailOrder.id}
                      onClick={() =>
                        handleStatusChange(detailOrder.id, 'DELIVERED')
                      }
                    >
                      <CheckCircle className="mr-1.5 h-3.5 w-3.5" /> Đã giao
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      disabled={updatingId === detailOrder.id}
                      onClick={() =>
                        handleStatusChange(detailOrder.id, 'CANCELLED')
                      }
                    >
                      <XCircle className="mr-1.5 h-3.5 w-3.5" /> Hủy đơn
                    </Button>
                  </div>
                </div>
              </>
            );
          })()}
        </DialogContent>
      </Dialog>

      <AlertConfirm
        open={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        title="Xóa đơn hàng"
        description="Bạn có chắc chắn muốn xóa đơn hàng này?"
        onConfirm={handleDeleteOrder}
      />
    </div>
  );
}
