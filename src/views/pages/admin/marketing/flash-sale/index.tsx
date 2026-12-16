'use client';

import { useState, useEffect, useCallback } from 'react';
import dayjs from 'dayjs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
  createAdminFlashSale,
  deleteAdminFlashSale,
  getAdminFlashSales,
  TFlashSale,
  TFlashSaleInput,
  updateAdminFlashSale,
  updateAdminFlashSaleStatus,
} from '@/services/admin-flashsale.service';
import { Edit, MoreHorizontal, Plus, Trash2, CheckCircle, XCircle } from 'lucide-react';

const STATUS_TABS = [
  { value: 'ALL', label: 'Tất cả' },
  { value: 'DRAFT', label: 'Nháp' },
  { value: 'SCHEDULED', label: 'Đã lên lịch' },
  { value: 'LIVE', label: 'Đang diễn ra' },
  { value: 'ENDED', label: 'Đã kết thúc' },
  { value: 'CANCELLED', label: 'Đã hủy' },
];

const EMPTY_FORM: TFlashSaleInput = {
  name: '',
  description: '',
  image: '',
  type: 'PLATFORM',
  startAt: '',
  endAt: '',
  isDraft: false,
};

export default function AdminFlashSalePage() {
  const [selectedTab, setSelectedTab] = useState<string>('ALL');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [items, setItems] = useState<TFlashSale[]>([]);
  const [totalItems, setTotalItems] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<TFlashSaleInput>(EMPTY_FORM);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleteOpen, setDeleteOpen] = useState<boolean>(false);

  const pageSize = 10;

  const fetchFlashSales = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await getAdminFlashSales({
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
      setItems(list);
      setTotalItems(payload?.totalItems ?? payload?.totalItem ?? list.length);
    } catch (error) {
      console.error(error);
      toastify.error('Lỗi', 'Không thể tải danh sách Flash Sale');
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, selectedTab]);

  useEffect(() => {
    fetchFlashSales();
  }, [fetchFlashSales]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setIsModalOpen(true);
  };

  const openEdit = (item: TFlashSale) => {
    setEditingId(item.id);
    setForm({
      name: item.name,
      description: item.description,
      image: item.image,
      type: item.type,
      startAt: item.startAt ? dayjs(item.startAt).format('YYYY-MM-DDTHH:mm') : '',
      endAt: item.endAt ? dayjs(item.endAt).format('YYYY-MM-DDTHH:mm') : '',
      isDraft: item.status === 'DRAFT',
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload: TFlashSaleInput = {
        ...form,
        startAt: new Date(form.startAt).toISOString(),
        endAt: new Date(form.endAt).toISOString(),
      };
      if (editingId) {
        await updateAdminFlashSale(editingId, payload);
        toastify.success('Thành công', 'Cập nhật Flash Sale thành công');
      } else {
        await createAdminFlashSale(payload);
        toastify.success('Thành công', 'Tạo Flash Sale thành công');
      }
      setIsModalOpen(false);
      fetchFlashSales();
    } catch (error) {
      console.error(error);
      toastify.error('Lỗi', 'Không thể lưu Flash Sale');
    }
  };

  const handleStatusChange = async (
    id: number,
    status: 'DRAFT' | 'SCHEDULED' | 'CANCELLED',
  ) => {
    try {
      await updateAdminFlashSaleStatus(id, status);
      toastify.success('Thành công', 'Cập nhật trạng thái thành công');
      fetchFlashSales();
    } catch (error) {
      console.error(error);
      toastify.error('Lỗi', 'Không thể cập nhật trạng thái');
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteAdminFlashSale(deleteId);
      toastify.success('Thành công', 'Đã xóa Flash Sale');
      setDeleteOpen(false);
      setDeleteId(null);
      fetchFlashSales();
    } catch (error) {
      console.error(error);
      toastify.error('Lỗi', 'Không thể xóa Flash Sale');
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Quản lý Flash Sale</CardTitle>
          <Button onClick={openCreate}>
            <Plus className="mr-2 h-4 w-4" /> Tạo Flash Sale
          </Button>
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
              {STATUS_TABS.map((tab) => (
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
                  <TableHead>Tên chương trình</TableHead>
                  <TableHead>Loại</TableHead>
                  <TableHead>Bắt đầu</TableHead>
                  <TableHead>Kết thúc</TableHead>
                  <TableHead>Trạng thái</TableHead>
                  <TableHead className="text-right">Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8">
                      Đang tải...
                    </TableCell>
                  </TableRow>
                ) : items.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      Chưa có Flash Sale nào
                    </TableCell>
                  </TableRow>
                ) : (
                  items.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{item.name}</TableCell>
                      <TableCell>{item.type}</TableCell>
                      <TableCell>{dayjs(item.startAt).format('DD/MM/YYYY HH:mm')}</TableCell>
                      <TableCell>{dayjs(item.endAt).format('DD/MM/YYYY HH:mm')}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">{item.status}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => openEdit(item)}>
                              <Edit className="mr-2 h-4 w-4" /> Chỉnh sửa
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleStatusChange(item.id, 'SCHEDULED')}
                            >
                              <CheckCircle className="mr-2 h-4 w-4" /> Lên lịch
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleStatusChange(item.id, 'CANCELLED')}
                            >
                              <XCircle className="mr-2 h-4 w-4" /> Hủy
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="text-destructive"
                              onClick={() => {
                                setDeleteId(item.id);
                                setDeleteOpen(true);
                              }}
                            >
                              <Trash2 className="mr-2 h-4 w-4" /> Xóa
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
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

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingId ? 'Cập nhật Flash Sale' : 'Tạo Flash Sale'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              placeholder="Tên Flash Sale"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
            <Input
              placeholder="Mô tả"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              required
            />
            <Input
              placeholder="URL ảnh banner"
              value={form.image}
              onChange={(e) => setForm({ ...form, image: e.target.value })}
              required
            />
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
                checked={Boolean(form.isDraft)}
                onChange={(e) => setForm({ ...form, isDraft: e.target.checked })}
              />
              Lưu dạng nháp (Draft)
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
        title="Xóa Flash Sale"
        description="Bạn có chắc chắn muốn xóa chương trình Flash Sale này?"
        onConfirm={handleDelete}
      />
    </div>
  );
}
