'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { toastify } from '@/components/ToastNotification';
import {
  getAdminProducts,
  updateProductStatus,
} from '@/services/admin-product.service';
import { TAdminProduct } from '@/types/admin/product';
import { formatCurrency } from '@/helpers/currency';
import {
  CheckCircle,
  CheckCircle2,
  Ban,
  Sparkles,
  Loader2,
  XCircle,
  RefreshCw,
  Bot,
  Trash2,
  Store,
} from 'lucide-react';
import {
  AiEvaluationBatchResult,
  AiProductEvaluationItem,
  mockEvaluateProductsWithAi,
} from './ai-approval.mock';

export default function AdminProductApprovalPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [products, setProducts] = useState<TAdminProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Multi-select state for AI evaluation
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [autoApprove, setAutoApprove] = useState(true);
  const [isAiEvaluating, setIsAiEvaluating] = useState(false);
  const [aiResult, setAiResult] = useState<AiEvaluationBatchResult | null>(null);
  const [resultTab, setResultTab] = useState<'all' | 'passed' | 'failed'>('all');

  const fetchPendingProducts = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await getAdminProducts({ status: 'DRAFT' });
      const payload = res?.data ?? res;
      const list = Array.isArray(payload?.data)
        ? payload.data
        : Array.isArray(payload)
          ? payload
          : [];
      setProducts(list);
      setSelectedIds(new Set());
    } catch (error) {
      console.error(error);
      toastify.error('Lỗi', 'Không thể tải danh sách sản phẩm chờ duyệt');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPendingProducts();
  }, [fetchPendingProducts]);

  const filtered = useMemo(() => {
    if (!searchQuery.trim()) return products;
    const q = searchQuery.toLowerCase();
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.shop?.name?.toLowerCase().includes(q) ||
        String(p.id).includes(q),
    );
  }, [products, searchQuery]);

  const allFilteredSelected =
    filtered.length > 0 && filtered.every((p) => selectedIds.has(p.id));
  const someFilteredSelected =
    filtered.some((p) => selectedIds.has(p.id)) && !allFilteredSelected;

  const toggleSelectAll = (checked: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (checked) {
        filtered.forEach((p) => next.add(p.id));
      } else {
        filtered.forEach((p) => next.delete(p.id));
      }
      return next;
    });
  };

  const toggleSelectOne = (productId: number, checked: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (checked) next.add(productId);
      else next.delete(productId);
      return next;
    });
  };

  const handleAction = async (id: number, status: 'PUBLISHED' | 'BANNED') => {
    try {
      await updateProductStatus(id, status);
      toastify.success(
        'Thành công',
        status === 'PUBLISHED'
          ? 'Đã duyệt sản phẩm'
          : 'Đã từ chối/khóa sản phẩm',
      );
      setAiResult((prev) =>
        prev
          ? {
              ...prev,
              failed: prev.failed.filter((item) => item.product.id !== id),
            }
          : prev,
      );
      fetchPendingProducts();
    } catch (error) {
      console.error(error);
      toastify.error('Lỗi', 'Không thể cập nhật trạng thái sản phẩm');
    }
  };

  const handleRunAiEvaluation = async () => {
    const selectedProducts = products.filter((p) => selectedIds.has(p.id));
    if (selectedProducts.length === 0) {
      toastify.error('Chưa chọn sản phẩm', 'Vui lòng tích chọn ít nhất 1 sản phẩm để gửi AI đánh giá.');
      return;
    }

    setIsAiEvaluating(true);
    try {
      const result = await mockEvaluateProductsWithAi(selectedProducts, {
        autoApprove,
      });

      setAiResult(result);
      setResultTab('all');

      // In mock mode, remove auto-approved products from the local pending table
      if (autoApprove && result.passed.length > 0) {
        const autoApprovedIds = new Set(
          result.passed.map((item) => item.product.id),
        );
        setProducts((prev) => prev.filter((p) => !autoApprovedIds.has(p.id)));
      }

      setSelectedIds(new Set());

      toastify.success(
        'AI đánh giá hoàn tất (Mock)',
        `Đã kiểm tra ${result.total} sản phẩm: ${result.passed.length} đạt${autoApprove ? ' (auto duyệt)' : ''}, ${result.failed.length} không đạt.`,
      );
    } catch (error) {
      console.error(error);
      toastify.error('Lỗi', 'Không thể chạy đánh giá AI');
    } finally {
      setIsAiEvaluating(false);
    }
  };

  const renderEvaluationCard = (item: AiProductEvaluationItem) => {
    const isPassed = item.decision === 'PASS';
    return (
      <div
        key={item.product.id}
        className={`rounded-lg border p-4 space-y-2.5 transition-colors ${
          isPassed
            ? 'border-emerald-200 bg-emerald-50/40 dark:border-emerald-900/60 dark:bg-emerald-950/20'
            : 'border-rose-200 bg-rose-50/40 dark:border-rose-900/60 dark:bg-rose-950/20'
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-mono text-muted-foreground">
                #{item.product.id}
              </span>
              <span className="font-semibold text-sm leading-snug">
                {item.product.name}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
              {item.product.shop?.name && (
                <span className="inline-flex items-center gap-1">
                  <Store className="h-3.5 w-3.5" />
                  {item.product.shop.name}
                </span>
              )}
              <span className="font-medium text-foreground">
                {formatCurrency(item.product.basePrice)}
              </span>
            </div>
          </div>

          <div className="flex flex-col items-end gap-1.5 shrink-0">
            <Badge
              variant={isPassed ? 'default' : 'destructive'}
              className={
                isPassed
                  ? 'bg-emerald-600 hover:bg-emerald-600 text-white'
                  : undefined
              }
            >
              {isPassed ? (
                <CheckCircle2 className="mr-1 h-3.5 w-3.5" />
              ) : (
                <XCircle className="mr-1 h-3.5 w-3.5" />
              )}
              {isPassed
                ? item.autoApproved
                  ? 'Pass • Auto duyệt'
                  : 'Pass'
                : 'Không Pass'}
            </Badge>
            <span className="text-xs font-medium text-muted-foreground">
              Điểm AI: <b className="text-foreground">{item.score}/100</b>
            </span>
          </div>
        </div>

        <p className="text-xs text-muted-foreground">{item.summary}</p>

        <ul className="space-y-1 text-xs">
          {item.reasons.map((reason, idx) => (
            <li key={idx} className="flex items-start gap-1.5">
              <span
                className={`mt-1.5 h-1.5 w-1.5 rounded-full shrink-0 ${
                  isPassed ? 'bg-emerald-500' : 'bg-rose-500'
                }`}
              />
              <span>{reason}</span>
            </li>
          ))}
        </ul>

        {!isPassed && (
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-rose-200/60 dark:border-rose-900/40">
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleAction(item.product.id, 'PUBLISHED')}
            >
              <CheckCircle className="mr-1 h-3.5 w-3.5 text-emerald-600" />
              Vẫn duyệt thủ công
            </Button>
            <Button
              size="sm"
              variant="destructive"
              onClick={() => handleAction(item.product.id, 'BANNED')}
            >
              <Ban className="mr-1 h-3.5 w-3.5" />
              Từ chối
            </Button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Main pending products card */}
      <Card>
        <CardHeader className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              Duyệt sản phẩm
              <Badge variant="secondary">{products.length} chờ duyệt</Badge>
            </CardTitle>
            <CardDescription className="mt-1">
              Tích chọn sản phẩm cần kiểm duyệt rồi gửi cho AI đánh giá và tự
              động duyệt, hoặc duyệt thủ công từng sản phẩm.
            </CardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Input
              placeholder="Tìm theo tên sản phẩm, shop, ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full sm:w-64"
            />
            <Button
              variant="outline"
              size="icon"
              onClick={fetchPendingProducts}
              disabled={isLoading || isAiEvaluating}
              title="Tải lại danh sách"
            >
              <RefreshCw
                className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`}
              />
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* AI Batch Action Bar */}
          <div className="flex flex-col gap-3 rounded-lg border bg-muted/40 p-3.5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 text-sm font-medium">
                <Bot className="h-4 w-4 text-primary" />
                <span>AI Kiểm duyệt tự động</span>
                <Badge variant="outline" className="text-[11px] font-normal">
                  Mock
                </Badge>
              </div>
              <span className="text-xs text-muted-foreground">
                Đã chọn{' '}
                <b className="text-foreground">{selectedIds.size}</b> /{' '}
                {filtered.length} sản phẩm
              </span>
              {selectedIds.size > 0 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-7 px-2 text-xs"
                  onClick={() => setSelectedIds(new Set())}
                  disabled={isAiEvaluating}
                >
                  Bỏ chọn
                </Button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <Switch
                  id="ai-auto-approve"
                  checked={autoApprove}
                  onCheckedChange={setAutoApprove}
                  disabled={isAiEvaluating}
                />
                <Label
                  htmlFor="ai-auto-approve"
                  className="text-xs sm:text-sm cursor-pointer"
                >
                  Tự động duyệt nếu đạt chuẩn
                </Label>
              </div>

              <Button
                type="button"
                onClick={handleRunAiEvaluation}
                disabled={selectedIds.size === 0 || isAiEvaluating}
              >
                {isAiEvaluating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    AI đang đánh giá ({selectedIds.size})...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-4 w-4" />
                    {autoApprove
                      ? `Gửi AI đánh giá & auto duyệt (${selectedIds.size})`
                      : `Gửi AI đánh giá (${selectedIds.size})`}
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Pending Products Table */}
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-11">
                    <Checkbox
                      aria-label="Chọn tất cả sản phẩm"
                      checked={
                        allFilteredSelected
                          ? true
                          : someFilteredSelected
                            ? 'indeterminate'
                            : false
                      }
                      onCheckedChange={(checked) =>
                        toggleSelectAll(checked === true)
                      }
                      disabled={isLoading || filtered.length === 0 || isAiEvaluating}
                    />
                  </TableHead>
                  <TableHead className="w-20">ID</TableHead>
                  <TableHead>Tên sản phẩm</TableHead>
                  <TableHead>Gian hàng</TableHead>
                  <TableHead>Giá cơ bản</TableHead>
                  <TableHead>Trạng thái</TableHead>
                  <TableHead className="text-right">Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, idx) => (
                    <TableRow key={`approval-skeleton-${idx}`}>
                      <TableCell>
                        <Skeleton className="h-4 w-4 rounded" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-10" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-48" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-28" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-24" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-5 w-16 rounded-full" />
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Skeleton className="h-8 w-20 rounded-md" />
                          <Skeleton className="h-8 w-20 rounded-md" />
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : filtered.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="text-center py-8 text-muted-foreground"
                    >
                      Không có sản phẩm chờ duyệt
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((product) => {
                    const isSelected = selectedIds.has(product.id);
                    return (
                      <TableRow
                        key={product.id}
                        data-state={isSelected ? 'selected' : undefined}
                      >
                        <TableCell>
                          <Checkbox
                            aria-label={`Chọn sản phẩm ${product.name}`}
                            checked={isSelected}
                            onCheckedChange={(checked) =>
                              toggleSelectOne(product.id, checked === true)
                            }
                            disabled={isAiEvaluating}
                          />
                        </TableCell>
                        <TableCell className="font-mono text-xs text-muted-foreground">
                          #{product.id}
                        </TableCell>
                        <TableCell className="font-medium">
                          {product.name}
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {product.shop?.name || '—'}
                        </TableCell>
                        <TableCell>{formatCurrency(product.basePrice)}</TableCell>
                        <TableCell>
                          <Badge variant="secondary">{product.status}</Badge>
                        </TableCell>
                        <TableCell className="text-right space-x-2 whitespace-nowrap">
                          <Button
                            size="sm"
                            onClick={() => handleAction(product.id, 'PUBLISHED')}
                            disabled={isAiEvaluating}
                          >
                            <CheckCircle className="mr-1 h-4 w-4" /> Duyệt
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleAction(product.id, 'BANNED')}
                            disabled={isAiEvaluating}
                          >
                            <Ban className="mr-1 h-4 w-4" /> Từ chối
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* AI Evaluation Results Section (Passed & Failed) */}
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Sparkles className="h-5 w-5 text-primary" />
              Kết quả đánh giá & tự động duyệt bằng AI
              <Badge variant="outline" className="text-[11px] font-normal">
                Mock Preview
              </Badge>
            </CardTitle>
            <CardDescription className="mt-1">
              Liệt kê chi tiết các sản phẩm đã pass (tự động duyệt) và không
              pass sau khi gửi AI kiểm tra.
            </CardDescription>
          </div>

          {aiResult && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setAiResult(null)}
            >
              <Trash2 className="mr-1.5 h-3.5 w-3.5" />
              Xóa kết quả
            </Button>
          )}
        </CardHeader>

        <CardContent>
          {isAiEvaluating ? (
            <div className="space-y-5">
              <div className="grid gap-3 sm:grid-cols-3">
                {Array.from({ length: 3 }).map((_, idx) => (
                  <div key={`ai-stat-skeleton-${idx}`} className="rounded-lg border p-3.5 space-y-2">
                    <Skeleton className="h-3.5 w-28" />
                    <Skeleton className="h-7 w-14" />
                  </div>
                ))}
              </div>
              <div className="grid gap-6 lg:grid-cols-2">
                {Array.from({ length: 2 }).map((_, colIdx) => (
                  <div key={`ai-col-skeleton-${colIdx}`} className="space-y-3">
                    <Skeleton className="h-4 w-32" />
                    {Array.from({ length: 2 }).map((__, cardIdx) => (
                      <div
                        key={`ai-card-skeleton-${colIdx}-${cardIdx}`}
                        className="rounded-lg border p-4 space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-1.5 flex-1">
                            <Skeleton className="h-4 w-48" />
                            <Skeleton className="h-3 w-32" />
                          </div>
                          <Skeleton className="h-5 w-24 rounded-full" />
                        </div>
                        <Skeleton className="h-3 w-full" />
                        <Skeleton className="h-3 w-5/6" />
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          ) : !aiResult ? (
            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-10 px-4 text-center">
              <Bot className="h-10 w-10 text-muted-foreground/60 mb-3" />
              <p className="text-sm font-medium">
                Chưa có kết quả đánh giá AI nào
              </p>
              <p className="mt-1 max-w-md text-xs text-muted-foreground">
                Hãy tích chọn các sản phẩm ở bảng phía trên rồi nhấn{' '}
                <b>&ldquo;Gửi AI đánh giá &amp; auto duyệt&rdquo;</b> để xem
                danh sách sản phẩm đã pass và không pass.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Summary metrics */}
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-lg border bg-card p-3.5">
                  <p className="text-xs text-muted-foreground">
                    Tổng sản phẩm đã gửi
                  </p>
                  <p className="mt-1 text-2xl font-bold">{aiResult.total}</p>
                </div>
                <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-3.5 dark:border-emerald-900/60 dark:bg-emerald-950/20">
                  <p className="text-xs text-emerald-700 dark:text-emerald-400">
                    Đã Pass{' '}
                    {aiResult.autoApproveEnabled ? '(Tự động duyệt)' : ''}
                  </p>
                  <p className="mt-1 text-2xl font-bold text-emerald-700 dark:text-emerald-400">
                    {aiResult.passed.length}
                  </p>
                </div>
                <div className="rounded-lg border border-rose-200 bg-rose-50/50 p-3.5 dark:border-rose-900/60 dark:bg-rose-950/20">
                  <p className="text-xs text-rose-700 dark:text-rose-400">
                    Không Pass (Cần kiểm tra)
                  </p>
                  <p className="mt-1 text-2xl font-bold text-rose-700 dark:text-rose-400">
                    {aiResult.failed.length}
                  </p>
                </div>
              </div>

              {/* Filter Tabs */}
              <Tabs
                value={resultTab}
                onValueChange={(val) =>
                  setResultTab(val as 'all' | 'passed' | 'failed')
                }
              >
                <TabsList>
                  <TabsTrigger value="all">
                    Tất cả ({aiResult.passed.length + aiResult.failed.length})
                  </TabsTrigger>
                  <TabsTrigger value="passed">
                    Đã Pass ({aiResult.passed.length})
                  </TabsTrigger>
                  <TabsTrigger value="failed">
                    Không Pass ({aiResult.failed.length})
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="all" className="mt-4">
                  <div className="grid gap-6 lg:grid-cols-2">
                    {/* Passed Column */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="flex items-center gap-1.5 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                          <CheckCircle2 className="h-4 w-4" />
                          Đã Pass ({aiResult.passed.length})
                        </h3>
                      </div>
                      {aiResult.passed.length === 0 ? (
                        <div className="rounded-lg border border-dashed p-6 text-center text-xs text-muted-foreground">
                          Không có sản phẩm nào pass trong lượt đánh giá này.
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {aiResult.passed.map(renderEvaluationCard)}
                        </div>
                      )}
                    </div>

                    {/* Failed Column */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="flex items-center gap-1.5 text-sm font-semibold text-rose-700 dark:text-rose-400">
                          <XCircle className="h-4 w-4" />
                          Không Pass ({aiResult.failed.length})
                        </h3>
                      </div>
                      {aiResult.failed.length === 0 ? (
                        <div className="rounded-lg border border-dashed p-6 text-center text-xs text-muted-foreground">
                          Tất cả sản phẩm đều đạt chuẩn!
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {aiResult.failed.map(renderEvaluationCard)}
                        </div>
                      )}
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="passed" className="mt-4">
                  {aiResult.passed.length === 0 ? (
                    <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
                      Không có sản phẩm nào pass trong lượt đánh giá này.
                    </div>
                  ) : (
                    <div className="grid gap-3 md:grid-cols-2">
                      {aiResult.passed.map(renderEvaluationCard)}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="failed" className="mt-4">
                  {aiResult.failed.length === 0 ? (
                    <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
                      Không có sản phẩm nào bị đánh trượt.
                    </div>
                  ) : (
                    <div className="grid gap-3 md:grid-cols-2">
                      {aiResult.failed.map(renderEvaluationCard)}
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
