'use client';

import { useState, useEffect } from 'react';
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
  createDeliveryType,
  deleteDeliveryType,
  getAdminDeliveryTypes,
  TDeliveryType,
  TDeliveryTypeInput,
  updateDeliveryType,
} from '@/services/admin-delivery-type.service';
import { formatCurrency } from '@/helpers/currency';
import { Edit, Plus, Trash2 } from 'lucide-react';

const EMPTY_FORM: TDeliveryTypeInput = {
  name: '',
  code: '',
  description: '',
  estimatedTime: '',
  countryCode: 'VN',
  basePrice: 0,
  pricePerKg: 0,
  isActive: true,
};

export default function AdminShippingSettingsPage() {
  const [items, setItems] = useState<TDeliveryType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<TDeliveryTypeInput>(EMPTY_FORM);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const fetchItems = async () => {
    setIsLoading(true);
    try {
      const res = await getAdminDeliveryTypes({ page: 1, limit: 100 });
      const payload = res?.data ?? res;
      const data = Array.isArray(payload?.data)
        ? payload.data
        : Array.isArray(payload)
          ? payload
          : [];
      setItems(data);
    } catch (error) {
      console.error(error);
      toastify.error('Lỗi', 'Không thể tải danh sách phương thức vận chuyển');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setIsModalOpen(true);
  };

  const openEdit = (item: TDeliveryType) => {
    setEditingId(item.id);
    setForm({
      name: item.name,
      code: item.code,
      description: item.description || '',
      estimatedTime: item.estimatedTime || '',
      countryCode: item.countryCode,
      basePrice: item.basePrice,
      pricePerKg: item.pricePerKg,
      isActive: item.isActive,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateDeliveryType(editingId, form);
        toastify.success('Thành công', 'Cập nhật phương thức vận chuyển thành công');
      } else {
        await createDeliveryType(form);
        toastify.success('Thành công', 'Tạo phương thức vận chuyển thành công');
      }
      setIsModalOpen(false);
      fetchItems();
    } catch (error) {
      console.error(error);
      toastify.error('Lỗi', 'Không thể lưu phương thức vận chuyển');
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteDeliveryType(deleteId);
      toastify.success('Thành công', 'Đã xóa phương thức vận chuyển');
      setDeleteOpen(false);
      setDeleteId(null);
      fetchItems();
    } catch (error) {
      console.error(error);
      toastify.error('Lỗi', 'Không thể xóa phương thức vận chuyển');
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Cài đặt vận chuyển (Delivery Types)</CardTitle>
          <Button onClick={openCreate}>
            <Plus className="mr-2 h-4 w-4" /> Thêm phương thức
          </Button>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tên</TableHead>
                  <TableHead>Mã</TableHead>
                  <TableHead>Quốc gia</TableHead>
                  <TableHead>Giá cơ bản</TableHead>
                  <TableHead>Giá / kg</TableHead>
                  <TableHead>Thời gian dự kiến</TableHead>
                  <TableHead>Trạng thái</TableHead>
                  <TableHead className="text-right">Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8">
                      Đang tải...
                    </TableCell>
                  </TableRow>
                ) : items.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                      Chưa có phương thức vận chuyển nào
                    </TableCell>
                  </TableRow>
                ) : (
                  items.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{item.name}</TableCell>
                      <TableCell>{item.code}</TableCell>
                      <TableCell>{item.countryCode}</TableCell>
                      <TableCell>{formatCurrency(item.basePrice)}</TableCell>
                      <TableCell>{formatCurrency(item.pricePerKg)}</TableCell>
                      <TableCell>{item.estimatedTime || '-'}</TableCell>
                      <TableCell>
                        <Badge variant={item.isActive ? 'default' : 'secondary'}>
                          {item.isActive ? 'Hoạt động' : 'Tạm tắt'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right space-x-2">
                        <Button variant="ghost" size="icon" onClick={() => openEdit(item)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive"
                          onClick={() => {
                            setDeleteId(item.id);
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
            <DialogTitle>
              {editingId ? 'Cập nhật phương thức vận chuyển' : 'Thêm phương thức vận chuyển'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Input
                placeholder="Tên (VD: Giao hàng nhanh)"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
              <Input
                placeholder="Mã (VD: FAST)"
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Input
                placeholder="Mã quốc gia (VD: VN)"
                value={form.countryCode}
                onChange={(e) => setForm({ ...form, countryCode: e.target.value })}
                required
              />
              <Input
                placeholder="Thời gian dự kiến (VD: 1-2 ngày)"
                value={form.estimatedTime || ''}
                onChange={(e) => setForm({ ...form, estimatedTime: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Input
                type="number"
                min={0}
                placeholder="Giá cơ bản"
                value={form.basePrice}
                onChange={(e) => setForm({ ...form, basePrice: Number(e.target.value) })}
                required
              />
              <Input
                type="number"
                min={0}
                placeholder="Giá mỗi kg"
                value={form.pricePerKg}
                onChange={(e) => setForm({ ...form, pricePerKg: Number(e.target.value) })}
                required
              />
            </div>
            <Input
              placeholder="Mô tả"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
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
        title="Xóa phương thức vận chuyển"
        description="Bạn có chắc chắn muốn xóa phương thức này?"
        onConfirm={handleDelete}
      />
    </div>
  );
}
