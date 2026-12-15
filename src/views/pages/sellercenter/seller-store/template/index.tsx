'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  CalendarDays,
  Layers,
  LayoutTemplate,
  Plus,
  MonitorSmartphone,
  Box,
  ArrowRight,
  Pencil,
  Trash2,
} from 'lucide-react';
import {
  createTemplate,
  deleteTemplate,
  getAllTemplatesBySeller,
  updateTemplate,
} from '@/services/template.service';
import { toastify } from '@/components/ToastNotification';
import { useRouter } from 'next/navigation';

interface Template {
  id: number;
  name: string;
  categoriesView: number[];
  WidgetIds: number[];
  sellerId: number;
  isActive: boolean;
  platform?: string;
  theme: string | null;
  createdAt: string;
}

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
};

export default function TemplateListPage() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Template | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '',
    theme: 'default',
    isActive: false,
  });

  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await getAllTemplatesBySeller();
      const payload = res?.data;
      const list = Array.isArray(payload?.data)
        ? payload.data
        : Array.isArray(payload)
          ? payload
          : [];
      setTemplates(list);
    } catch (error) {
      console.error('Failed to fetch templates:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', theme: 'default', isActive: false });
    setModalOpen(true);
  };

  const openEdit = (tpl: Template) => {
    setEditing(tpl);
    setForm({
      name: tpl.name || '',
      theme: tpl.theme || 'default',
      isActive: Boolean(tpl.isActive),
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toastify.error('Lỗi', 'Vui lòng nhập tên template');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        theme: form.theme.trim() || null,
        isActive: form.isActive,
        categoriesView: editing?.categoriesView ?? [],
        WidgetIds: editing?.WidgetIds ?? [],
      };
      const res = editing
        ? await updateTemplate(editing.id, payload)
        : await createTemplate(payload);

      if (res.status === 'success') {
        toastify.success(
          'Thành công',
          editing ? 'Đã cập nhật template' : 'Đã tạo template mới',
        );
        setModalOpen(false);
        fetchData();
      } else {
        toastify.error('Lỗi', res.message || 'Không thể lưu template');
      }
    } catch (error) {
      console.error(error);
      toastify.error('Lỗi', 'Không thể lưu template');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const res = await deleteTemplate(id);
      if (res.status === 'success') {
        toastify.success('Thành công', 'Đã xóa template');
        fetchData();
      } else {
        toastify.error('Lỗi', res.message || 'Không thể xóa template');
      }
    } catch (error) {
      console.error(error);
      toastify.error('Lỗi', 'Không thể xóa template');
    }
  };

  const handleToggleActive = async (tpl: Template) => {
    try {
      const res = await updateTemplate(tpl.id, {
        name: tpl.name,
        theme: tpl.theme,
        isActive: !tpl.isActive,
        categoriesView: tpl.categoriesView ?? [],
        WidgetIds: tpl.WidgetIds ?? [],
      });
      if (res.status === 'success') {
        toastify.success('Thành công', 'Đã cập nhật trạng thái template');
        fetchData();
      } else {
        toastify.error('Lỗi', res.message || 'Không thể cập nhật trạng thái');
      }
    } catch (error) {
      console.error(error);
      toastify.error('Lỗi', 'Không thể cập nhật trạng thái');
    }
  };

  const modal = (
    <Dialog open={modalOpen} onOpenChange={setModalOpen}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {editing ? `Chỉnh sửa Template #${editing.id}` : 'Tạo Template Mới'}
          </DialogTitle>
          <DialogDescription>
            Thiết lập tên, chủ đề giao diện và trạng thái kích hoạt cho gian
            hàng.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="tpl-name">Tên mẫu giao diện</Label>
            <Input
              id="tpl-name"
              required
              placeholder="VD: Giao diện Tết 2026"
              value={form.name}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, name: e.target.value }))
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="tpl-theme">Theme</Label>
            <Input
              id="tpl-theme"
              placeholder="default / dark / festive"
              value={form.theme}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, theme: e.target.value }))
              }
            />
          </div>
          <div className="flex items-center gap-2">
            <Switch
              id="tpl-active"
              checked={form.isActive}
              onCheckedChange={(checked) =>
                setForm((prev) => ({ ...prev, isActive: checked }))
              }
            />
            <Label htmlFor="tpl-active" className="cursor-pointer">
              Kích hoạt làm giao diện chính
            </Label>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalOpen(false)}
              disabled={saving}
            >
              Hủy
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Đang lưu...' : 'Lưu'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );

  // --- Empty State Component ---
  if (!isLoading && templates.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-4">
        <div className="bg-muted/30 p-6 rounded-full mb-2">
          <Box className="w-12 h-12 text-muted-foreground" />
        </div>
        <h3 className="text-2xl font-semibold tracking-tight">
          Chưa có mẫu giao diện nào
        </h3>
        <p className="text-muted-foreground max-w-sm">
          Bạn chưa tạo bất kỳ template nào. Hãy bắt đầu tạo giao diện đầu tiên
          của bạn ngay hôm nay.
        </p>
        <Button className="mt-4" size="lg" onClick={openCreate}>
          <Plus className="mr-2 h-4 w-4" /> Tạo Template Mới
        </Button>
        {modal}
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 px-4">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Template Của Tôi
          </h1>
          <p className="text-muted-foreground mt-1">
            Quản lý và theo dõi trạng thái các mẫu giao diện bán hàng.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="mr-2 h-4 w-4" /> Tạo Mới
        </Button>
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading
          ? Array.from({ length: 6 }).map((_, index) => (
              <Card key={index} className="h-full flex flex-col rounded-2xl">
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start">
                    <Skeleton className="h-6 w-3/4 mb-2" />
                    <Skeleton className="h-5 w-16 rounded-full" />
                  </div>
                  <Skeleton className="h-4 w-1/3" />
                </CardHeader>
                <CardContent className="flex-grow space-y-3 py-4">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-2/3" />
                  <div className="flex gap-2 mt-4">
                    <Skeleton className="h-6 w-12 rounded-md" />
                    <Skeleton className="h-6 w-12 rounded-md" />
                  </div>
                </CardContent>
                <CardFooter>
                  <Skeleton className="h-10 w-full rounded-lg" />
                </CardFooter>
              </Card>
            ))
          : templates.map((template) => (
              <TemplateCard
                key={template.id}
                template={template}
                onEdit={() => openEdit(template)}
                onDelete={() => handleDelete(template.id)}
                onToggleActive={() => handleToggleActive(template)}
              />
            ))}
      </div>

      {modal}
    </div>
  );
}

function TemplateCard({
  template,
  onEdit,
  onDelete,
  onToggleActive,
}: {
  template: Template;
  onEdit: () => void;
  onDelete: () => void;
  onToggleActive: () => void;
}) {
  const router = useRouter();
  return (
    <Card className="group h-full flex flex-col justify-between rounded-2xl border-border/50 shadow-sm transition-all duration-300 overflow-hidden bg-card">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start gap-2">
          <div className="space-y-1">
            <h3 className="font-semibold text-lg leading-none tracking-tight group-hover:text-primary transition-colors">
              {template.name}
            </h3>
            <div className="flex items-center text-sm text-muted-foreground gap-1">
              <LayoutTemplate className="w-3.5 h-3.5" />
              <span>{template.theme || 'default'}</span>
            </div>
          </div>
          <button type="button" onClick={onToggleActive} className="cursor-pointer">
            <Badge
              variant={template.isActive ? 'default' : 'secondary'}
              className={`${
                template.isActive
                  ? 'bg-green-500/15 text-green-700 hover:bg-green-500/25 dark:bg-green-500/20 dark:text-green-400'
                  : 'bg-gray-100 text-gray-500 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400'
              } border-0 font-medium px-2.5 py-0.5`}
            >
              {template.isActive ? 'Active' : 'Inactive'}
            </Badge>
          </button>
        </div>
      </CardHeader>

      <CardContent className="py-2 space-y-4 flex-grow">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground flex items-center gap-1.5">
            <MonitorSmartphone className="w-4 h-4" /> Platform
          </span>
          <Badge
            variant="outline"
            className="font-normal border-primary/20 bg-primary/5 text-primary"
          >
            {template.platform || 'WEB'}
          </Badge>
        </div>

        <div className="space-y-1.5">
          <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider flex items-center gap-1">
            <Layers className="w-3 h-3" /> Categories View
          </span>
          <div className="flex flex-wrap gap-1.5">
            {template.categoriesView?.length > 0 ? (
              template.categoriesView.map((catId) => (
                <Badge
                  key={catId}
                  variant="secondary"
                  className="text-[10px] px-1.5 py-0 h-5 bg-muted text-muted-foreground hover:bg-muted/80"
                >
                  ID: {catId}
                </Badge>
              ))
            ) : (
              <span className="text-xs text-muted-foreground italic">None</span>
            )}
          </div>
        </div>
      </CardContent>

      <div className="h-px bg-border/50 w-full my-2" />

      <CardFooter className="pt-0 pb-4 flex items-center justify-between gap-2">
        <div className="flex items-center text-xs text-muted-foreground gap-1.5">
          <CalendarDays className="w-3.5 h-3.5" />
          {formatDate(template.createdAt)}
        </div>

        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={onEdit}
            title="Sửa template"
          >
            <Pencil className="w-3.5 h-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-destructive hover:text-destructive"
            onClick={onDelete}
            title="Xóa template"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-xs font-medium hover:bg-primary/10 hover:text-primary p-0 px-2 h-8 cursor-pointer"
            onClick={() =>
              router.push(`/sellercenter/seller-store/template/${template.id}`)
            }
          >
            Thiết kế <ArrowRight className="w-3 h-3 ml-1" />
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
