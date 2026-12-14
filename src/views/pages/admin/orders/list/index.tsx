'use client';

import { useState, useEffect, useMemo } from 'react';
import dayjs from 'dayjs';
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
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toastify } from '@/components/ToastNotification';
import { PaginationWithLinks } from '@/components/pagination-table';
import AlertConfirm from '@/components/AlertConfirm';
import {
  deleteAdminOrder,
  getAdminOrders,
  TAdminOrderStatus,
  updateAdminOrderStatus,
} from '@/services/admin-order.service';
import { formatCurrency } from '@/helpers/currency';
import { MoreHorizontal, Trash2, CheckCircle, Truck, XCircle } from 'lucide-react';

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
  PENDING_PAYMENT: { label: 'Chờ thanh toán', className: 'bg-yellow-500/15 text-yellow-700' },
  PENDING_PICKUP: { label: 'Chờ lấy hàng', className: 'bg-blue-500/15 text-blue-700' },
  PENDING_DELIVERY: { label: 'Đang giao', className: 'bg-indigo-500/15 text-indigo-700' },
  DELIVERED: { label: 'Đã giao', className: 'bg-green-500/15 text-green-700' },
  RETURNED: { label: 'Hoàn trả', className: 'bg-orange-500/15 text-orange-700' },
  CANCELLED: { label: 'Đã hủy', className: 'bg-red-500/15 text-red-700' },
};

export default function AdminOrderListPage() {
  const [selectedTab, setSelectedTab] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [ordersData, setOrdersData] = useState<any[]>([]);
  const [totalItems, setTotalItems] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState<boolean>(false);
  const [orderToDelete, setOrderToDelete] = useState<number | null>(null);

  const pageSize = 10;

  const fetchOrders = async () => {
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
      setTotalItems(payload?.totalItems ?? payload?.totalItem ?? list.length);
    } catch (error) {
      console.error(error);
      toastify.error('Lỗi', 'Không thể tải danh sách đơn hàng');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [currentPage, selectedTab]);

  const filteredOrders = useMemo(() => {
    if (!searchQuery.trim()) return ordersData;
    const q = searchQuery.toLowerCase();
    return ordersData.filter(
      (o) =>
        String(o.id).includes(q) ||
        o.shop?.name?.toLowerCase().includes(q) ||
        o.receiver?.name?.toLowerCase().includes(q),
    );
  }, [ordersData, searchQuery]);

  const handleStatusChange = async (id: number, status: TAdminOrderStatus) => {
    try {
      await updateAdminOrderStatus(id, status);
      toastify.success('Thành công', 'Cập nhật trạng thái đơn hàng thành công');
      fetchOrders();
    } catch (error) {
      console.error(error);
      toastify.error('Lỗi', 'Không thể cập nhật trạng thái đơn hàng');
    }
  };

  const handleDeleteOrder = async () => {
    if (!orderToDelete) return;
    try {
      await deleteAdminOrder(orderToDelete);
      toastify.success('Thành công', 'Đã xóa đơn hàng');
      setDeleteConfirmOpen(false);
      setOrderToDelete(null);
      fetchOrders();
    } catch (error) {
      console.error(error);
      toastify.error('Lỗi', 'Không thể xóa đơn hàng');
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Quản lý đơn hàng</CardTitle>
          <Input
            placeholder="Tìm theo mã đơn, shop, người nhận..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="max-w-xs"
          />
        </CardHeader>
        <CardContent className="space-y-4">
          <Tabs
            value={selectedTab}
            onValueChange={(val) => {
              setSelectedTab(val);
              setCurrentPage(1);
            }}
          >
            <TabsList className="flex-wrap h-auto">
              {TAB_OPTIONS.map((tab) => (
                <TabsTrigger key={tab.value} value={tab.value}>
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Mã đơn</TableHead>
                  <TableHead>Cửa hàng</TableHead>
                  <TableHead>Sản phẩm</TableHead>
                  <TableHead>Tổng tiền</TableHead>
                  <TableHead>Trạng thái</TableHead>
                  <TableHead>Ngày tạo</TableHead>
                  <TableHead className="text-right">Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">
                      Đang tải...
                    </TableCell>
                  </TableRow>
                ) : filteredOrders.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      Không có đơn hàng nào
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredOrders.map((order) => {
                    const badge = STATUS_BADGE[order.status] ?? {
                      label: order.status,
                      className: 'bg-muted text-foreground',
                    };
                    const total =
                      order.items?.reduce(
                        (sum: number, item: any) =>
                          sum + (item.skuPrice || 0) * (item.quantity || 1),
                        0,
                      ) ?? 0;
                    return (
                      <TableRow key={order.id}>
                        <TableCell className="font-medium">#{order.id}</TableCell>
                        <TableCell>{order.shop?.name || `Shop #${order.shopId}`}</TableCell>
                        <TableCell>{order.items?.length ?? 0} sản phẩm</TableCell>
                        <TableCell>{formatCurrency(total)}</TableCell>
                        <TableCell>
                          <Badge className={badge.className} variant="secondary">
                            {badge.label}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {order.createdAt
                            ? dayjs(order.createdAt).format('DD/MM/YYYY HH:mm')
                            : '-'}
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                onClick={() => handleStatusChange(order.id, 'PENDING_DELIVERY')}
                              >
                                <Truck className="mr-2 h-4 w-4" /> Chuyển Đang giao
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleStatusChange(order.id, 'DELIVERED')}
                              >
                                <CheckCircle className="mr-2 h-4 w-4" /> Đánh dấu Đã giao
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleStatusChange(order.id, 'CANCELLED')}
                              >
                                <XCircle className="mr-2 h-4 w-4" /> Hủy đơn
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="text-destructive"
                                onClick={() => {
                                  setOrderToDelete(order.id);
                                  setDeleteConfirmOpen(true);
                                }}
                              >
                                <Trash2 className="mr-2 h-4 w-4" /> Xóa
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

          <PaginationWithLinks
            page={currentPage}
            pageSize={pageSize}
            totalCount={totalItems}
          />
        </CardContent>
      </Card>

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
