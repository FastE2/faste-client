'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import dayjs from 'dayjs';
import {
  Zap,
  Plus,
  RefreshCw,
  Pencil,
  Package,
  Trash2,
  Calendar,
  Search,
  Ban,
  CheckCircle2,
  FileText,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from '@/components/ui/card';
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
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toastify } from '@/components/ToastNotification';
import { formatCurrency } from '@/helpers/currency';
import {
  getAllProductPublicBySeller,
  getProductById,
} from '@/services/product.service';
import {
  addSellerFlashSaleItems,
  createSellerFlashSale,
  deleteSellerFlashSaleItem,
  getSellerFlashSaleById,
  getSellerFlashSales,
  TSellerFlashSale,
  TSellerFlashSaleItem,
  updateSellerFlashSale,
  updateSellerFlashSaleItem,
  updateSellerFlashSaleStatus,
} from '@/services/seller-flashsale.service';

const STATUS_TABS = [
  { value: 'ALL', label: 'Tất cả' },
  { value: 'LIVE', label: 'Đang diễn ra' },
  { value: 'SCHEDULED', label: 'Sắp diễn ra' },
  { value: 'DRAFT', label: 'Nháp' },
  { value: 'ENDED', label: 'Đã kết thúc' },
  { value: 'CANCELLED', label: 'Đã hủy' },
];

const STATUS_BADGE: Record<string, { label: string; className: string }> = {
  LIVE: {
    label: 'Đang diễn ra',
    className: 'bg-emerald-500/15 text-emerald-700',
  },
  SCHEDULED: {
    label: 'Sắp diễn ra',
    className: 'bg-sky-500/15 text-sky-700',
  },
  DRAFT: { label: 'Nháp', className: 'bg-muted text-muted-foreground' },
  ENDED: { label: 'Đã kết thúc', className: 'bg-slate-200 text-slate-700' },
  CANCELLED: { label: 'Đã hủy', className: 'bg-rose-500/15 text-rose-700' },
};

const EMPTY_FORM = {
  name: '',
  description: '',
  image: 'https://placehold.co/800x400?text=Flash+Sale',
  startAt: '',
  endAt: '',
  isDraft: false,
};

export default function SellerFlashSalePage() {
  const [statusTab, setStatusTab] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [flashSales, setFlashSales] = useState<TSellerFlashSale[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Create / Edit Flash Sale dialog
  const [formOpen, setFormOpen] = useState(false);
  const [editingSale, setEditingSale] = useState<TSellerFlashSale | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [isSaving, setIsSaving] = useState(false);

  // Items management dialog
  const [itemsModalOpen, setItemsModalOpen] = useState(false);
  const [activeSale, setActiveSale] = useState<TSellerFlashSale | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [sellerProducts, setSellerProducts] = useState<any[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState<string>('');
  const [productSkus, setProductSkus] = useState<any[]>([]);
  const [loadingSkus, setLoadingSkus] = useState(false);
  const [newItemForm, setNewItemForm] = useState({
    skuId: '',
    flashPrice: '',
    stock: '',
  });
  const [editingItemId, setEditingItemId] = useState<number | null>(null);
  const [editItemValues, setEditItemValues] = useState({
    flashPrice: '',
    stock: '',
  });
  const [isItemBusy, setIsItemBusy] = useState(false);

  const fetchFlashSales = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await getSellerFlashSales({
        page: 1,
        limit: 50,
        ...(statusTab !== 'ALL' ? { status: statusTab } : {}),
      });
      const payload = res?.data ?? res;
      const list = Array.isArray(payload?.data)
        ? payload.data
        : Array.isArray(payload)
          ? payload
          : [];
      setFlashSales(list);
    } catch (error) {
      console.error(error);
      toastify.error('Lỗi', 'Không thể tải danh sách Flash Sale của shop');
    } finally {
      setIsLoading(false);
    }
  }, [statusTab]);

  useEffect(() => {
    fetchFlashSales();
  }, [fetchFlashSales]);

  const filtered = useMemo(() => {
    if (!searchQuery.trim()) return flashSales;
    const q = searchQuery.toLowerCase();
    return flashSales.filter(
      (f) =>
        f.name?.toLowerCase().includes(q) ||
        f.description?.toLowerCase().includes(q) ||
        String(f.id).includes(q),
    );
  }, [flashSales, searchQuery]);

  const openCreateModal = () => {
    setEditingSale(null);
    setForm({
      ...EMPTY_FORM,
      startAt: dayjs().add(1, 'hour').format('YYYY-MM-DDTHH:mm'),
      endAt: dayjs().add(1, 'day').format('YYYY-MM-DDTHH:mm'),
    });
    setFormOpen(true);
  };

  const openEditModal = (sale: TSellerFlashSale) => {
    setEditingSale(sale);
    setForm({
      name: sale.name || '',
      description: sale.description || '',
      image: sale.image || '',
      startAt: sale.startAt
        ? dayjs(sale.startAt).format('YYYY-MM-DDTHH:mm')
        : '',
      endAt: sale.endAt ? dayjs(sale.endAt).format('YYYY-MM-DDTHH:mm') : '',
      isDraft: sale.status === 'DRAFT',
    });
    setFormOpen(true);
  };

  const handleSaveFlashSale = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.startAt || !form.endAt) {
      toastify.error('Thiếu thông tin', 'Vui lòng nhập tên và khung giờ Flash Sale');
      return;
    }
    setIsSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        image:
          form.image.trim() || 'https://placehold.co/800x400?text=Flash+Sale',
        startAt: new Date(form.startAt).toISOString(),
        endAt: new Date(form.endAt).toISOString(),
        isDraft: form.isDraft,
      };
      if (editingSale) {
        await updateSellerFlashSale(editingSale.id, payload);
        toastify.success('Thành công', 'Đã cập nhật Flash Sale');
      } else {
        await createSellerFlashSale(payload);
        toastify.success('Thành công', 'Đã tạo chương trình Flash Sale');
      }
      setFormOpen(false);
      fetchFlashSales();
    } catch (error: any) {
      console.error(error);
      toastify.error(
        'Lỗi',
        error?.response?.data?.message || 'Không thể lưu Flash Sale',
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleStatusChange = async (
    id: number,
    status: 'DRAFT' | 'SCHEDULED' | 'CANCELLED',
  ) => {
    try {
      await updateSellerFlashSaleStatus(id, status);
      toastify.success('Thành công', 'Đã cập nhật trạng thái Flash Sale');
      fetchFlashSales();
    } catch (error: any) {
      console.error(error);
      toastify.error(
        'Lỗi',
        error?.response?.data?.message || 'Không thể đổi trạng thái',
      );
    }
  };

  const loadSaleDetail = async (id: number) => {
    setLoadingDetail(true);
    try {
      const res = await getSellerFlashSaleById(id);
      setActiveSale(res?.data ?? res);
    } catch (error) {
      console.error(error);
      toastify.error('Lỗi', 'Không thể tải chi tiết sản phẩm trong Flash Sale');
    } finally {
      setLoadingDetail(false);
    }
  };

  const loadSellerProducts = useCallback(async () => {
    if (sellerProducts.length > 0) return;
    setLoadingProducts(true);
    try {
      const res = await getAllProductPublicBySeller({ page: 1, limit: 100 });
      const payload = res?.data ?? res;
      const list = Array.isArray(payload?.data)
        ? payload.data
        : Array.isArray(payload)
          ? payload
          : [];
      setSellerProducts(list);
    } catch (error) {
      console.error(error);
      toastify.error('Lỗi', 'Không thể tải danh sách sản phẩm của shop');
    } finally {
      setLoadingProducts(false);
    }
  }, [sellerProducts.length]);

  const handleSelectProduct = async (productId: string) => {
    setSelectedProductId(productId);
    setNewItemForm({ skuId: '', flashPrice: '', stock: '' });

    const found = sellerProducts.find((p) => String(p.id) === productId);
    if (found?.skus && found.skus.length > 0 && found.skus[0]?.id) {
      setProductSkus(found.skus);
      return;
    }

    setLoadingSkus(true);
    try {
      const res = await getProductById(productId);
      const detail = res?.data ?? res;
      setProductSkus(Array.isArray(detail?.skus) ? detail.skus : []);
    } catch (error) {
      console.error(error);
      setProductSkus([]);
      toastify.error('Lỗi', 'Không thể tải danh sách SKU của sản phẩm');
    } finally {
      setLoadingSkus(false);
    }
  };

  const handleSelectSku = (skuId: string) => {
    const sku = productSkus.find((s) => String(s.id) === skuId);
    const originalPrice = Number(sku?.price ?? 0);
    const availableStock = Number(sku?.stock ?? sku?.quantity ?? 0);
    setNewItemForm({
      skuId,
      flashPrice:
        originalPrice > 0 ? String(Math.max(1, Math.round(originalPrice * 0.9))) : '',
      stock: availableStock > 0 ? String(Math.min(availableStock, 50)) : '1',
    });
  };

  const openItemsModal = (sale: TSellerFlashSale) => {
    setActiveSale(sale);
    setItemsModalOpen(true);
    setEditingItemId(null);
    setSelectedProductId('');
    setProductSkus([]);
    setNewItemForm({ skuId: '', flashPrice: '', stock: '' });
    loadSaleDetail(sale.id);
    loadSellerProducts();
  };

  const existingSkuIds = useMemo(
    () => new Set((activeSale?.items || []).map((i) => Number(i.skuId))),
    [activeSale],
  );

  const selectedSkuObj = useMemo(
    () => productSkus.find((s) => String(s.id) === newItemForm.skuId) || null,
    [productSkus, newItemForm.skuId],
  );

  const formatSkuLabel = (sku: any) => {
    const attrs =
      sku.value ||
      (sku.attributes && typeof sku.attributes === 'object'
        ? Object.values(sku.attributes).join(' / ')
        : '') ||
      sku.skuCode ||
      `SKU #${sku.id}`;
    const stock = sku.stock ?? sku.quantity ?? 0;
    return `${attrs} — ${formatCurrency(Number(sku.price || 0))} (Kho: ${stock})`;
  };

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSale) return;
    const skuId = Number(newItemForm.skuId);
    const flashPrice = Number(newItemForm.flashPrice);
    const stock = Number(newItemForm.stock);
    if (!skuId || flashPrice <= 0 || stock < 0) {
      toastify.error('Lỗi', 'Nhập đúng SKU ID, giá Flash Sale (>0) và số lượng');
      return;
    }
    setIsItemBusy(true);
    try {
      await addSellerFlashSaleItems(activeSale.id, [
        { skuId, flashPrice, stock },
      ]);
      toastify.success('Thành công', 'Đã thêm sản phẩm vào Flash Sale');
      setNewItemForm({ skuId: '', flashPrice: '', stock: '' });
      await loadSaleDetail(activeSale.id);
      fetchFlashSales();
    } catch (error: any) {
      console.error(error);
      toastify.error(
        'Lỗi',
        error?.response?.data?.message || 'Không thể thêm sản phẩm',
      );
    } finally {
      setIsItemBusy(false);
    }
  };

  const handleUpdateItem = async (itemId: number) => {
    if (!activeSale) return;
    setIsItemBusy(true);
    try {
      await updateSellerFlashSaleItem(activeSale.id, itemId, {
        flashPrice: Number(editItemValues.flashPrice),
        stock: Number(editItemValues.stock),
      });
      toastify.success('Thành công', 'Đã cập nhật sản phẩm Flash Sale');
      setEditingItemId(null);
      await loadSaleDetail(activeSale.id);
    } catch (error: any) {
      console.error(error);
      toastify.error(
        'Lỗi',
        error?.response?.data?.message || 'Không thể cập nhật sản phẩm',
      );
    } finally {
      setIsItemBusy(false);
    }
  };

  const handleDeleteItem = async (itemId: number) => {
    if (!activeSale) return;
    setIsItemBusy(true);
    try {
      await deleteSellerFlashSaleItem(activeSale.id, itemId);
      toastify.success('Thành công', 'Đã xóa sản phẩm khỏi Flash Sale');
      await loadSaleDetail(activeSale.id);
      fetchFlashSales();
    } catch (error: any) {
      console.error(error);
      toastify.error(
        'Lỗi',
        error?.response?.data?.message || 'Không thể xóa sản phẩm',
      );
    } finally {
      setIsItemBusy(false);
    }
  };

  return (
    <div className="container mx-auto p-4 md:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-600">
            <Zap className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Flash Sale của Shop
            </h1>
            <p className="text-sm text-muted-foreground">
              Tạo và quản lý khung giờ Flash Sale, sản phẩm và giá ưu đãi cho
              gian hàng.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={fetchFlashSales}
            disabled={isLoading}
          >
            <RefreshCw
              className={`mr-2 h-4 w-4 ${isLoading ? 'animate-spin' : ''}`}
            />
            Tải lại
          </Button>
          <Button onClick={openCreateModal}>
            <Plus className="mr-2 h-4 w-4" />
            Tạo Flash Sale
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card className="shadow-none">
        <CardContent className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <Tabs value={statusTab} onValueChange={setStatusTab}>
            <TabsList className="flex-wrap h-auto">
              {STATUS_TABS.map((tab) => (
                <TabsTrigger key={tab.value} value={tab.value}>
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          <div className="relative w-full md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Tìm tên chương trình, ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <div className="rounded-lg border bg-card overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40">
              <TableHead className="w-[70px]">ID</TableHead>
              <TableHead>Chương trình</TableHead>
              <TableHead>Khung giờ</TableHead>
              <TableHead>Trạng thái</TableHead>
              <TableHead className="text-right">Thao tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, idx) => (
                <TableRow key={`fs-skel-${idx}`}>
                  <TableCell>
                    <Skeleton className="h-4 w-10" />
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1.5">
                      <Skeleton className="h-4 w-48" />
                      <Skeleton className="h-3 w-64" />
                    </div>
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-40" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-5 w-24 rounded-full" />
                  </TableCell>
                  <TableCell className="text-right">
                    <Skeleton className="ml-auto h-8 w-36" />
                  </TableCell>
                </TableRow>
              ))
            ) : filtered.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="text-center py-12 text-muted-foreground"
                >
                  Chưa có chương trình Flash Sale nào
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((sale) => {
                const badge = STATUS_BADGE[sale.status] ?? {
                  label: sale.status,
                  className: 'bg-muted',
                };
                return (
                  <TableRow key={sale.id}>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      #{sale.id}
                    </TableCell>
                    <TableCell>
                      <div className="space-y-0.5 max-w-md">
                        <p className="font-semibold text-sm">{sale.name}</p>
                        {sale.description && (
                          <p className="text-xs text-muted-foreground line-clamp-1">
                            {sale.description}
                          </p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-xs whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                        <span>
                          {dayjs(sale.startAt).format('DD/MM/YYYY HH:mm')} →{' '}
                          {dayjs(sale.endAt).format('DD/MM/YYYY HH:mm')}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={badge.className} variant="secondary">
                        {badge.label}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right whitespace-nowrap space-x-1.5">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openItemsModal(sale)}
                      >
                        <Package className="mr-1.5 h-3.5 w-3.5" />
                        Sản phẩm
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openEditModal(sale)}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      {sale.status === 'DRAFT' && (
                        <Button
                          size="sm"
                          onClick={() => handleStatusChange(sale.id, 'SCHEDULED')}
                          title="Lên lịch chạy"
                        >
                          <CheckCircle2 className="mr-1 h-3.5 w-3.5" />
                          Lên lịch
                        </Button>
                      )}
                      {sale.status === 'SCHEDULED' && (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => handleStatusChange(sale.id, 'DRAFT')}
                          title="Chuyển về nháp"
                        >
                          <FileText className="mr-1 h-3.5 w-3.5" />
                          Nháp
                        </Button>
                      )}
                      {sale.status !== 'CANCELLED' &&
                        sale.status !== 'ENDED' && (
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() =>
                              handleStatusChange(sale.id, 'CANCELLED')
                            }
                            title="Hủy Flash Sale"
                          >
                            <Ban className="h-3.5 w-3.5" />
                          </Button>
                        )}
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Create / Edit Flash Sale Modal */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-2xl w-[95vw]">
          <DialogHeader>
            <DialogTitle>
              {editingSale
                ? `Cập nhật Flash Sale #${editingSale.id}`
                : 'Tạo chương trình Flash Sale mới'}
            </DialogTitle>
            <DialogDescription>
              Thiết lập tên, ảnh banner và khung giờ áp dụng cho gian hàng.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveFlashSale} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="fs-name">Tên chương trình</Label>
              <Input
                id="fs-name"
                required
                placeholder="VD: Flash Sale Cuối Tuần Giảm 50%"
                value={form.name}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, name: e.target.value }))
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="fs-desc">Mô tả</Label>
              <Textarea
                id="fs-desc"
                rows={2}
                value={form.description}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, description: e.target.value }))
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="fs-img">Ảnh Banner URL</Label>
              <Input
                id="fs-img"
                type="url"
                required
                value={form.image}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, image: e.target.value }))
                }
              />
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="fs-start">Bắt đầu</Label>
                <Input
                  id="fs-start"
                  type="datetime-local"
                  required
                  value={form.startAt}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, startAt: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="fs-end">Kết thúc</Label>
                <Input
                  id="fs-end"
                  type="datetime-local"
                  required
                  value={form.endAt}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, endAt: e.target.value }))
                  }
                />
              </div>
            </div>
            {!editingSale && (
              <div className="flex items-center gap-2">
                <Switch
                  id="fs-draft"
                  checked={form.isDraft}
                  onCheckedChange={(checked) =>
                    setForm((prev) => ({ ...prev, isDraft: checked }))
                  }
                />
                <Label htmlFor="fs-draft" className="cursor-pointer">
                  Lưu ở trạng thái Nháp (DRAFT)
                </Label>
              </div>
            )}
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setFormOpen(false)}
                disabled={isSaving}
              >
                Hủy
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving ? 'Đang lưu...' : 'Lưu chương trình'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Items Management Modal */}
      <Dialog open={itemsModalOpen} onOpenChange={setItemsModalOpen}>
        <DialogContent className="sm:max-w-4xl w-[95vw] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              Sản phẩm trong Flash Sale: {activeSale?.name}
            </DialogTitle>
            <DialogDescription>
              Thêm, sửa giá/số lượng hoặc xóa SKU tham gia chương trình này.
            </DialogDescription>
          </DialogHeader>

          {/* Add new item: Step 1 Select Product -> Step 2 Select SKU */}
          <form
            onSubmit={handleAddItem}
            className="space-y-3 rounded-lg border bg-muted/30 p-3.5"
          >
            <div className="grid sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">1. Chọn sản phẩm</Label>
                <Select
                  value={selectedProductId}
                  onValueChange={handleSelectProduct}
                  disabled={loadingProducts || isItemBusy}
                >
                  <SelectTrigger className="w-full bg-background">
                    <SelectValue
                      placeholder={
                        loadingProducts
                          ? 'Đang tải sản phẩm...'
                          : 'Chọn sản phẩm của shop'
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {sellerProducts.length === 0 ? (
                      <div className="px-2 py-3 text-xs text-muted-foreground text-center">
                        Không có sản phẩm nào
                      </div>
                    ) : (
                      sellerProducts.map((product) => (
                        <SelectItem key={product.id} value={String(product.id)}>
                          #{product.id} — {product.name}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <Label className="text-xs">2. Chọn phân loại (SKU)</Label>
                <Select
                  value={newItemForm.skuId}
                  onValueChange={handleSelectSku}
                  disabled={!selectedProductId || loadingSkus || isItemBusy}
                >
                  <SelectTrigger className="w-full bg-background">
                    <SelectValue
                      placeholder={
                        !selectedProductId
                          ? 'Vui lòng chọn sản phẩm trước'
                          : loadingSkus
                            ? 'Đang tải SKU...'
                            : productSkus.length === 0
                              ? 'Sản phẩm chưa có SKU'
                              : 'Chọn SKU tham gia'
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {productSkus.map((sku) => {
                      const alreadyAdded = existingSkuIds.has(Number(sku.id));
                      return (
                        <SelectItem
                          key={sku.id}
                          value={String(sku.id)}
                          disabled={alreadyAdded}
                        >
                          {formatSkuLabel(sku)}
                          {alreadyAdded ? ' (Đã thêm)' : ''}
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-3 items-end">
              <div className="space-y-1">
                <Label className="text-xs">
                  Giá Flash Sale (đ)
                  {selectedSkuObj?.price != null && (
                    <span className="ml-1 text-muted-foreground font-normal">
                      (Gốc: {formatCurrency(Number(selectedSkuObj.price))})
                    </span>
                  )}
                </Label>
                <Input
                  type="number"
                  min={1}
                  placeholder="VD: 99000"
                  disabled={!newItemForm.skuId || isItemBusy}
                  value={newItemForm.flashPrice}
                  onChange={(e) =>
                    setNewItemForm((prev) => ({
                      ...prev,
                      flashPrice: e.target.value,
                    }))
                  }
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">
                  Số lượng mở bán
                  {selectedSkuObj && (
                    <span className="ml-1 text-muted-foreground font-normal">
                      (Kho: {selectedSkuObj.stock ?? selectedSkuObj.quantity ?? 0})
                    </span>
                  )}
                </Label>
                <Input
                  type="number"
                  min={0}
                  placeholder="VD: 50"
                  disabled={!newItemForm.skuId || isItemBusy}
                  value={newItemForm.stock}
                  onChange={(e) =>
                    setNewItemForm((prev) => ({ ...prev, stock: e.target.value }))
                  }
                />
              </div>
              <Button
                type="submit"
                disabled={!newItemForm.skuId || isItemBusy}
              >
                <Plus className="mr-1 h-4 w-4" />
                Thêm vào Flash Sale
              </Button>
            </div>
          </form>

          {/* Items table */}
          <div className="rounded-md border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40">
                  <TableHead>SKU</TableHead>
                  <TableHead>Giá Flash Sale</TableHead>
                  <TableHead>Kho / Đã bán</TableHead>
                  <TableHead className="text-right">Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loadingDetail ? (
                  Array.from({ length: 3 }).map((_, idx) => (
                    <TableRow key={`item-skel-${idx}`}>
                      <TableCell>
                        <Skeleton className="h-4 w-28" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-20" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-16" />
                      </TableCell>
                      <TableCell className="text-right">
                        <Skeleton className="ml-auto h-7 w-16" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : !activeSale?.items?.length ? (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="text-center py-8 text-xs text-muted-foreground"
                    >
                      Chưa có SKU nào trong Flash Sale này
                    </TableCell>
                  </TableRow>
                ) : (
                  activeSale.items.map((item: TSellerFlashSaleItem) => {
                    const isEditing = editingItemId === item.id;
                    return (
                      <TableRow key={item.id}>
                        <TableCell className="text-xs">
                          <p className="font-medium">
                            {item.sku?.product?.name || `SKU #${item.skuId}`}
                          </p>
                          <p className="text-muted-foreground font-mono">
                            SKU #{item.skuId}
                            {item.sku?.value ? ` • ${item.sku.value}` : ''}
                          </p>
                        </TableCell>
                        <TableCell className="text-xs">
                          {isEditing ? (
                            <Input
                              type="number"
                              className="h-8 w-28"
                              value={editItemValues.flashPrice}
                              onChange={(e) =>
                                setEditItemValues((prev) => ({
                                  ...prev,
                                  flashPrice: e.target.value,
                                }))
                              }
                            />
                          ) : (
                            <span className="font-semibold text-rose-600">
                              {formatCurrency(item.flashPrice)}
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="text-xs">
                          {isEditing ? (
                            <Input
                              type="number"
                              className="h-8 w-20"
                              value={editItemValues.stock}
                              onChange={(e) =>
                                setEditItemValues((prev) => ({
                                  ...prev,
                                  stock: e.target.value,
                                }))
                              }
                            />
                          ) : (
                            <span>
                              {item.stock} / {item.sold ?? 0} đã bán
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="text-right space-x-1 whitespace-nowrap">
                          {isEditing ? (
                            <>
                              <Button
                                size="sm"
                                className="h-7 px-2 text-xs"
                                disabled={isItemBusy}
                                onClick={() => handleUpdateItem(item.id)}
                              >
                                Lưu
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-7 px-2 text-xs"
                                onClick={() => setEditingItemId(null)}
                              >
                                Hủy
                              </Button>
                            </>
                          ) : (
                            <>
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-7 px-2"
                                onClick={() => {
                                  setEditingItemId(item.id);
                                  setEditItemValues({
                                    flashPrice: String(item.flashPrice),
                                    stock: String(item.stock),
                                  });
                                }}
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                className="h-7 px-2"
                                disabled={isItemBusy}
                                onClick={() => handleDeleteItem(item.id)}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
