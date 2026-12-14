'use client';

import { useState, useEffect } from 'react';
import dayjs from 'dayjs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toastify } from '@/components/ToastNotification';
import AlertConfirm from '@/components/AlertConfirm';
import {
  createAdminCoupon,
  deleteAdminCoupon,
  getAdminCoupons,
  TCoupon,
  TCouponInput,
  updateAdminCoupon,
} from '@/services/admin-coupon.service';
import { formatCurrency } from '@/helpers/currency';
import { Edit, Plus, Trash2 } from 'lucide-react';

const EMPTY_FORM: TCouponInput = {
  code: '',
  totalQuantity: 100,
  perUserLimit: 1,
  minOrderValue: 0,
  isActive: true,
  valueType: 'PERCENTAGE',
  value: 10,
  startAt: '',
  endAt: '',
};

export default function AdminCouponsPage() {
  const [items, setItems] = useState<TCoupon[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<TCouponInput>(EMPTY_FORM);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const fetchCoupons = async () => {
    setIsLoading(true);
    try {
      const res = await getAdminCoupons({ page: 1, limit: 100 });
      const payload = res?.data ?? res;
      const list = Array.isArray(payload?.data)
        ? payload.data
        : Array.isArray(payload)
          ? payload
          : [];
      setItems(list);
    } catch (error) {
      console.error(error);
      toastify.error('Lỗi', 'Không thể tải danh sách coupon');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setIsModalOpen(true);
  };

  const openEdit = (v: TCoupon) => {
    setEditingId(v.id);
    setForm({
      code: v.code,
      totalQuantity: v.totalQuantity,
      perUserLimit: v.perUserLimit,
      minOrderValue: v.minOrderValue,
      isActive: v.isActive,
      valueType: v.discount?.valueType || 'PERCENTAGE',
      value: v.discount?.value || 0,
      startAt: dayjs(v.startAt).format('YYYY-MM-DDTHH:mm'),
      endAt: dayjs(v.endAt).format('YYYY-MM-DDTHH:mm'),
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        startAt: new Date(form.startAt).toISOString(),
        endAt: new Date(form.endAt).toISOString(),
      };
      if (editingId) {
        await updateAdminCoupon(editingId, payload);
        toastify.success('Thành công', 'Cập nhật coupon thành công');
      } else {
        await createAdminCoupon(payload);
        toastify.success('Thành công', 'Tạo coupon thành công');
      }
      setIsModalOpen(false);
      fetchCoupons();
    } catch (error) {
      console.error(error);
      toastify.error('Lỗi', 'Không thể lưu coupon');
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteAdminCoupon(deleteId);
      toastify.success('Thành công', 'Đã xóa coupon');
      setDeleteOpen(false);
      setDeleteId(null);
      fetchCoupons();
    } catch (error) {
      console.error(error);
      toastify.error('Lỗi', 'Không thể xóa coupon');
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Coupon sàn</CardTitle>
          <Button onClick={openCreate}>
            <Plus className="mr-2 h-4 w-4" /> Tạo Coupon
          </Button>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Mã</TableHead>
                  <TableHead>Giảm giá</TableHead>
                  <TableHead>Đơn tối thiểu</TableHead>
                  <TableHead>Số lượng</TableHead>
                  <TableHead>Thời gian</TableHead>
                  <TableHead>Trạng thái</TableHead>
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
                ) : items.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      Chưa có voucher nào
                    </TableCell>
                  </TableRow>
                ) : (
                  items.map((v) => (
                    <TableRow key={v.id}>
                      <TableCell className="font-mono font-semibold">{v.code}</TableCell>
                      <TableCell>
                        {v.discount
                          ? v.discount.valueType === 'PERCENTAGE'
                            ? `${v.discount.value}%`
                            : formatCurrency(v.discount.value)
                          : '-'}
                      </TableCell>
                      <TableCell>{formatCurrency(v.minOrderValue)}</TableCell>
                      <TableCell>{v.totalQuantity}</TableCell>
                      <TableCell className="text-xs">
                        {dayjs(v.startAt).format('DD/MM/YYYY')} - {dayjs(v.endAt).format('DD/MM/YYYY')}
                      </TableCell>
                      <TableCell>
                        <Badge variant={v.isActive ? 'default' : 'secondary'}>
                          {v.isActive ? 'Hoạt động' : 'Tạm tắt'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right space-x-2">
                        <Button variant="ghost" size="icon" onClick={() => openEdit(v)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive"
                          onClick={() => {
                            setDeleteId(v.id);
                            setDeleteOpen(true);
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingId ? 'Cập nhật Coupon' : 'Tạo Coupon'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              placeholder="Mã voucher (VD: FASTE10)"
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value })}
              required
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                className="border rounded-md px-3 py-2 text-sm bg-background"
                value={form.valueType}
                onChange={(e) =>
                  setForm({ ...form, valueType: e.target.value as 'PERCENTAGE' | 'FIXED' })
                }
                disabled={Boolean(editingId)}
              >
                <option value="PERCENTAGE">Phần trăm (%)</option>
                <option value="FIXED">Số tiền cố định</option>
              </select>
              <Input
                type="number"
                min={1}
                placeholder="Giá trị giảm"
                value={form.value}
                onChange={(e) => setForm({ ...form, value: Number(e.target.value) })}
                disabled={Boolean(editingId)}
                required
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <Input
                type="number"
                min={1}
                placeholder="Số lượng"
                value={form.totalQuantity}
                onChange={(e) => setForm({ ...form, totalQuantity: Number(e.target.value) })}
                required
              />
              <Input
                type="number"
                min={1}
                placeholder="Giới hạn/user"
                value={form.perUserLimit}
                onChange={(e) => setForm({ ...form, perUserLimit: Number(e.target.value) })}
                required
              />
              <Input
                type="number"
                min={0}
                placeholder="Đơn tối thiểu"
                value={form.minOrderValue}
                onChange={(e) => setForm({ ...form, minOrderValue: Number(e.target.value) })}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Input
                type="datetime-local"
                value={form.startAt}
                onChange={(e) => setForm({ ...form, startAt: e.target.value })}
                required
              />
              <Input
                type="datetime-local"
                value={form.endAt}
                onChange={(e) => setForm({ ...form, endAt: e.target.value })}
                required
              />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              />
              Kích hoạt
            </label>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
                Hủy
              </Button>
              <Button type="submit">Lưu</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertConfirm
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Xóa Coupon"
        description="Bạn có chắc chắn muốn xóa coupon này?"
        onConfirm={handleDelete}
      />
    </div>
  );
}
