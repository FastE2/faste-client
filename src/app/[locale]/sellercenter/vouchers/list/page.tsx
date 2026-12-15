'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import dayjs from 'dayjs';
import {
  TicketPercent,
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
  Search,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toastify } from '@/components/ToastNotification';
import { formatCurrency } from '@/helpers/currency';
import {
  createAdminCoupon,
  deleteAdminCoupon,
  getAdminCoupons,
  TCoupon,
  updateAdminCoupon,
} from '@/services/admin-coupon.service';

const EMPTY_FORM = {
  code: '',
  valueType: 'PERCENTAGE' as 'PERCENTAGE' | 'FIXED',
  value: '',
  minOrderValue: '0',
  totalQuantity: '100',
  perUserLimit: '1',
  startAt: '',
  endAt: '',
  isActive: true,
};

export default function SellerVoucherListPage() {
  const [coupons, setCoupons] = useState<TCoupon[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<TCoupon | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [isSaving, setIsSaving] = useState(false);

  const fetchCoupons = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await getAdminCoupons({ page: 1, limit: 100 });
      const payload = res?.data ?? res;
      const list = Array.isArray(payload?.data)
        ? payload.data
        : Array.isArray(payload)
          ? payload
          : [];
      setCoupons(list);
    } catch (error) {
      console.error(error);
      toastify.error('Lỗi', 'Không thể tải danh sách mã giảm giá');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCoupons();
  }, [fetchCoupons]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return coupons.filter((c) => {
      if (statusFilter === 'ACTIVE' && !c.isActive) return false;
      if (statusFilter === 'INACTIVE' && c.isActive) return false;
      if (q && !c.code.toLowerCase().includes(q) && !String(c.id).includes(q)) {
        return false;
      }
      return true;
    });
  }, [coupons, searchQuery, statusFilter]);

  const openCreate = () => {
    setEditingCoupon(null);
    setForm({
      ...EMPTY_FORM,
      startAt: dayjs().format('YYYY-MM-DDTHH:mm'),
      endAt: dayjs().add(7, 'day').format('YYYY-MM-DDTHH:mm'),
    });
    setModalOpen(true);
  };

  const openEdit = (c: TCoupon) => {
    setEditingCoupon(c);
    setForm({
      code: c.code,
      valueType: c.discount?.valueType || 'PERCENTAGE',
      value: String(c.discount?.value ?? ''),
      minOrderValue: String(c.minOrderValue ?? 0),
      totalQuantity: String(c.totalQuantity ?? 100),
      perUserLimit: String(c.perUserLimit ?? 1),
      startAt: c.startAt ? dayjs(c.startAt).format('YYYY-MM-DDTHH:mm') : '',
      endAt: c.endAt ? dayjs(c.endAt).format('YYYY-MM-DDTHH:mm') : '',
      isActive: Boolean(c.isActive),
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.code.trim() || !form.value || !form.startAt || !form.endAt) {
      toastify.error('Thiếu thông tin', 'Vui lòng điền đầy đủ các trường bắt buộc');
      return;
    }
    setIsSaving(true);
    try {
      const payload = {
        code: form.code.trim().toUpperCase(),
        valueType: form.valueType,
        value: Number(form.value),
        minOrderValue: Number(form.minOrderValue || 0),
        totalQuantity: Number(form.totalQuantity || 1),
        perUserLimit: Number(form.perUserLimit || 1),
        startAt: new Date(form.startAt).toISOString(),
        endAt: new Date(form.endAt).toISOString(),
        isActive: form.isActive,
      };
      if (editingCoupon) {
        await updateAdminCoupon(editingCoupon.id, payload);
        toastify.success('Thành công', 'Đã cập nhật voucher');
      } else {
        await createAdminCoupon(payload);
        toastify.success('Thành công', 'Đã tạo voucher mới');
      }
      setModalOpen(false);
      fetchCoupons();
    } catch (error: any) {
      console.error(error);
      toastify.error(
        'Lỗi',
        error?.response?.data?.message || 'Không thể lưu voucher',
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleActive = async (c: TCoupon) => {
    try {
      await updateAdminCoupon(c.id, { isActive: !c.isActive });
      toastify.success('Thành công', 'Đã cập nhật trạng thái voucher');
      fetchCoupons();
    } catch (error) {
      console.error(error);
      toastify.error('Lỗi', 'Không thể cập nhật trạng thái');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteAdminCoupon(id);
      toastify.success('Thành công', 'Đã xóa voucher');
      fetchCoupons();
    } catch (error) {
      console.error(error);
      toastify.error('Lỗi', 'Không thể xóa voucher');
    }
  };

  return (
    <div className="container mx-auto p-4 md:p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-primary/10 text-primary">
            <TicketPercent className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Mã giảm giá của Shop
            </h1>
            <p className="text-sm text-muted-foreground">
              Tạo và quản lý voucher khuyến mãi áp dụng cho đơn hàng.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={fetchCoupons} disabled={isLoading}>
            <RefreshCw
              className={`mr-2 h-4 w-4 ${isLoading ? 'animate-spin' : ''}`}
            />
            Tải lại
          </Button>
          <Button onClick={openCreate}>
            <Plus className="mr-2 h-4 w-4" />
            Tạo Voucher
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card className="shadow-none">
        <CardContent className="p-4 flex flex-col sm:flex-row gap-3 justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Tìm theo mã voucher..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select
            value={statusFilter}
            onValueChange={(v) => setStatusFilter(v as any)}
          >
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Tất cả trạng thái</SelectItem>
              <SelectItem value="ACTIVE">Đang hoạt động</SelectItem>
              <SelectItem value="INACTIVE">Tạm tắt</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Table */}
      <div className="rounded-lg border bg-card overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40">
              <TableHead>Mã Voucher</TableHead>
              <TableHead>Mức giảm</TableHead>
              <TableHead>Đơn tối thiểu</TableHead>
              <TableHead>Lượt dùng / Giới hạn</TableHead>
              <TableHead>Hiệu lực</TableHead>
              <TableHead>Trạng thái</TableHead>
              <TableHead className="text-right">Thao tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, idx) => (
                <TableRow key={`v-skel-${idx}`}>
                  <TableCell>
                    <Skeleton className="h-4 w-24" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-20" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-20" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-24" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-36" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-5 w-20 rounded-full" />
                  </TableCell>
                  <TableCell className="text-right">
                    <Skeleton className="ml-auto h-8 w-20" />
                  </TableCell>
                </TableRow>
              ))
            ) : filtered.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="text-center py-12 text-muted-foreground"
                >
                  Chưa có mã giảm giá nào
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-mono font-bold text-primary">
                    {c.code}
                  </TableCell>
                  <TableCell className="font-semibold">
                    {c.discount?.valueType === 'PERCENTAGE'
                      ? `${c.discount.value}%`
                      : formatCurrency(c.discount?.value ?? 0)}
                  </TableCell>
                  <TableCell>{formatCurrency(c.minOrderValue ?? 0)}</TableCell>
                  <TableCell className="text-xs">
                    Tổng: <b>{c.totalQuantity}</b> • Mỗi khách:{' '}
                    <b>{c.perUserLimit}</b>
                  </TableCell>
                  <TableCell className="text-xs whitespace-nowrap">
                    {dayjs(c.startAt).format('DD/MM/YYYY')} →{' '}
                    {dayjs(c.endAt).format('DD/MM/YYYY')}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={c.isActive}
                        onCheckedChange={() => handleToggleActive(c)}
                      />
                      <Badge
                        variant={c.isActive ? 'default' : 'secondary'}
                        className={
                          c.isActive
                            ? 'bg-emerald-600 hover:bg-emerald-600 text-white'
                            : undefined
                        }
                      >
                        {c.isActive ? 'Hoạt động' : 'Tạm tắt'}
                      </Badge>
                    </div>
                  </TableCell>
                  <TableCell className="text-right space-x-1.5 whitespace-nowrap">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => openEdit(c)}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDelete(c.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Create / Edit Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingCoupon ? `Sửa Voucher ${editingCoupon.code}` : 'Tạo Voucher mới'}
            </DialogTitle>
            <DialogDescription>
              Thiết lập mã giảm giá, giá trị giảm và thời gian áp dụng.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Mã Voucher</Label>
                <Input
                  required
                  placeholder="VD: FASTE20"
                  value={form.code}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, code: e.target.value.toUpperCase() }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>Loại giảm giá</Label>
                <Select
                  value={form.valueType}
                  onValueChange={(v) =>
                    setForm((p) => ({
                      ...p,
                      valueType: v as 'PERCENTAGE' | 'FIXED',
                    }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PERCENTAGE">Theo phần trăm (%)</SelectItem>
                    <SelectItem value="FIXED">Số tiền cố định (đ)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>
                  Giá trị giảm ({form.valueType === 'PERCENTAGE' ? '%' : 'đ'})
                </Label>
                <Input
                  type="number"
                  min={1}
                  required
                  value={form.value}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, value: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>Đơn tối thiểu (đ)</Label>
                <Input
                  type="number"
                  min={0}
                  value={form.minOrderValue}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, minOrderValue: e.target.value }))
                  }
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Tổng số lượt dùng</Label>
                <Input
                  type="number"
                  min={1}
                  value={form.totalQuantity}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, totalQuantity: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>Giới hạn mỗi khách</Label>
                <Input
                  type="number"
                  min={1}
                  value={form.perUserLimit}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, perUserLimit: e.target.value }))
                  }
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Bắt đầu</Label>
                <Input
                  type="datetime-local"
                  required
                  value={form.startAt}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, startAt: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>Kết thúc</Label>
                <Input
                  type="datetime-local"
                  required
                  value={form.endAt}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, endAt: e.target.value }))
                  }
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Switch
                id="voucher-active"
                checked={form.isActive}
                onCheckedChange={(checked) =>
                  setForm((p) => ({ ...p, isActive: checked }))
                }
              />
              <Label htmlFor="voucher-active" className="cursor-pointer">
                Kích hoạt ngay
              </Label>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setModalOpen(false)}
                disabled={isSaving}
              >
                Hủy
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving ? 'Đang lưu...' : 'Lưu Voucher'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
