'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import dayjs from 'dayjs';
import Image from 'next/image';
import {
  Star,
  MessageSquareReply,
  Pencil,
  Trash2,
  RefreshCw,
  Search,
  CheckCircle2,
  Clock,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toastify } from '@/components/ToastNotification';
import { getDetailShopMe } from '@/services/shop.service';
import {
  createReviewReply,
  deleteReviewReply,
  getAllReviews,
  updateReviewReply,
} from '@/services/review.service';

interface SellerReviewItem {
  id: number;
  orderItemId: number;
  productId: number;
  rating: number;
  message: string | null;
  reason?: string | null;
  serviceSeller?: number;
  serviceShip?: number;
  images?: string[];
  isAnonymous?: boolean;
  createdAt: string;
  user?: { id?: number; name?: string; avatar?: string | null };
  product?: { id?: number; name?: string; images?: string[] };
  replies?: {
    id: number;
    comment: string;
    createdAt: string;
    updatedAt?: string;
  }[];
  reply?: {
    id: number;
    comment: string;
    createdAt: string;
  } | null;
}

function getReviewReply(review: SellerReviewItem) {
  if (review.reply) return review.reply;
  if (Array.isArray(review.replies) && review.replies.length > 0) {
    return review.replies[0];
  }
  return null;
}

export default function SellerOrderReviewsPage() {
  const [sellerId, setSellerId] = useState<number | undefined>(undefined);
  const [reviews, setReviews] = useState<SellerReviewItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [ratingFilter, setRatingFilter] = useState<string>('ALL');
  const [replyFilter, setReplyFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Reply modal state
  const [replyModalOpen, setReplyModalOpen] = useState(false);
  const [targetReview, setTargetReview] = useState<SellerReviewItem | null>(
    null,
  );
  const [editingReplyId, setEditingReplyId] = useState<number | null>(null);
  const [replyComment, setReplyComment] = useState('');
  const [isSubmittingReply, setIsSubmittingReply] = useState(false);

  const pageSize = 10;

  useEffect(() => {
    getDetailShopMe()
      .then((res) => {
        const shopId = res?.data?.shopid ?? res?.data?.id;
        if (shopId) setSellerId(Number(shopId));
      })
      .catch(() => {});
  }, []);

  const fetchReviews = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await getAllReviews({
        page,
        limit: pageSize,
        ...(sellerId ? { sellerId } : {}),
        ...(ratingFilter !== 'ALL' ? { rating: Number(ratingFilter) } : {}),
        ...(replyFilter === 'REPLIED'
          ? { isReply: true }
          : replyFilter === 'UNREPLIED'
            ? { isReply: false }
            : {}),
        sortBy: 'createdAt',
        order: 'desc',
      });

      const payload: any = res?.data ?? [];
      const list = Array.isArray(payload?.data)
        ? payload.data
        : Array.isArray(payload)
          ? payload
          : [];
      setReviews(list);
    } catch (error) {
      console.error(error);
      toastify.error('Lỗi', 'Không thể tải danh sách đánh giá');
    } finally {
      setIsLoading(false);
    }
  }, [page, sellerId, ratingFilter, replyFilter]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const filteredReviews = useMemo(() => {
    if (!searchQuery.trim()) return reviews;
    const q = searchQuery.toLowerCase();
    return reviews.filter(
      (r) =>
        String(r.id).includes(q) ||
        String(r.productId).includes(q) ||
        r.message?.toLowerCase().includes(q) ||
        r.product?.name?.toLowerCase().includes(q) ||
        r.user?.name?.toLowerCase().includes(q),
    );
  }, [reviews, searchQuery]);

  const stats = useMemo(() => {
    const total = reviews.length;
    const replied = reviews.filter((r) => Boolean(getReviewReply(r))).length;
    const avg =
      total > 0
        ? (
            reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) / total
          ).toFixed(1)
        : '0.0';
    return { total, replied, unreplied: total - replied, avg };
  }, [reviews]);

  const openReplyDialog = (review: SellerReviewItem) => {
    const existing = getReviewReply(review);
    setTargetReview(review);
    setEditingReplyId(existing ? existing.id : null);
    setReplyComment(existing ? existing.comment : '');
    setReplyModalOpen(true);
  };

  const handleSubmitReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetReview) return;
    const trimmed = replyComment.trim();
    if (!trimmed) {
      toastify.error('Lỗi', 'Nội dung phản hồi không được để trống');
      return;
    }
    if (trimmed.length > 200) {
      toastify.error('Lỗi', 'Nội dung phản hồi tối đa 200 ký tự');
      return;
    }

    setIsSubmittingReply(true);
    try {
      const res = editingReplyId
        ? await updateReviewReply(editingReplyId, trimmed)
        : await createReviewReply(targetReview.id, trimmed);

      if (res.status === 'success') {
        toastify.success(
          'Thành công',
          editingReplyId
            ? 'Đã cập nhật phản hồi đánh giá'
            : 'Đã gửi phản hồi đánh giá',
        );
        setReplyModalOpen(false);
        fetchReviews();
      } else {
        toastify.error('Lỗi', res.message || 'Không thể gửi phản hồi');
      }
    } catch (error) {
      console.error(error);
      toastify.error('Lỗi', 'Không thể gửi phản hồi');
    } finally {
      setIsSubmittingReply(false);
    }
  };

  const handleDeleteReply = async (replyId: number) => {
    try {
      const res = await deleteReviewReply(replyId);
      if (res.status === 'success') {
        toastify.success('Thành công', 'Đã xóa phản hồi');
        fetchReviews();
      } else {
        toastify.error('Lỗi', res.message || 'Không thể xóa phản hồi');
      }
    } catch (error) {
      console.error(error);
      toastify.error('Lỗi', 'Không thể xóa phản hồi');
    }
  };

  return (
    <div className="container mx-auto p-4 md:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Quản lý đánh giá của Shop
          </h1>
          <p className="text-sm text-muted-foreground">
            Xem đánh giá từ khách hàng và phản hồi trực tiếp (POST/PUT/DELETE
            /reviews/reply/:id).
          </p>
        </div>
        <Button variant="outline" onClick={fetchReviews} disabled={isLoading}>
          <RefreshCw
            className={`mr-2 h-4 w-4 ${isLoading ? 'animate-spin' : ''}`}
          />
          Tải lại
        </Button>
      </div>

      {/* KPI */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="shadow-none">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Đánh giá trang này</p>
            {isLoading ? (
              <Skeleton className="mt-2 h-7 w-12" />
            ) : (
              <p className="mt-1 text-2xl font-bold">{stats.total}</p>
            )}
          </CardContent>
        </Card>
        <Card className="shadow-none">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Điểm trung bình</p>
            {isLoading ? (
              <Skeleton className="mt-2 h-7 w-16" />
            ) : (
              <p className="mt-1 text-2xl font-bold flex items-center gap-1 text-amber-500">
                {stats.avg} <Star className="h-5 w-5 fill-amber-400" />
              </p>
            )}
          </CardContent>
        </Card>
        <Card className="shadow-none">
          <CardContent className="p-4">
            <p className="text-xs text-emerald-700">Đã phản hồi</p>
            {isLoading ? (
              <Skeleton className="mt-2 h-7 w-12" />
            ) : (
              <p className="mt-1 text-2xl font-bold text-emerald-600">
                {stats.replied}
              </p>
            )}
          </CardContent>
        </Card>
        <Card className="shadow-none">
          <CardContent className="p-4">
            <p className="text-xs text-amber-700">Chưa phản hồi</p>
            {isLoading ? (
              <Skeleton className="mt-2 h-7 w-12" />
            ) : (
              <p className="mt-1 text-2xl font-bold text-amber-600">
                {stats.unreplied}
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="shadow-none">
        <CardContent className="p-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative sm:col-span-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Tìm theo nội dung, sản phẩm, khách hàng, ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>

          <Select
            value={ratingFilter}
            onValueChange={(v) => {
              setRatingFilter(v);
              setPage(1);
            }}
          >
            <SelectTrigger>
              <SelectValue placeholder="Số sao" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Tất cả số sao</SelectItem>
              {[5, 4, 3, 2, 1].map((s) => (
                <SelectItem key={s} value={String(s)}>
                  {s} sao
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={replyFilter}
            onValueChange={(v) => {
              setReplyFilter(v);
              setPage(1);
            }}
          >
            <SelectTrigger>
              <SelectValue placeholder="Trạng thái phản hồi" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Tất cả trạng thái</SelectItem>
              <SelectItem value="UNREPLIED">Chưa phản hồi</SelectItem>
              <SelectItem value="REPLIED">Đã phản hồi</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Reviews List */}
      <div className="space-y-3">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, idx) => (
            <Card key={`rev-skel-${idx}`} className="shadow-none">
              <CardContent className="p-4 space-y-3">
                <div className="flex justify-between">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-5 w-24 rounded-full" />
                </div>
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </CardContent>
            </Card>
          ))
        ) : filteredReviews.length === 0 ? (
          <Card className="shadow-none">
            <CardContent className="py-12 text-center text-sm text-muted-foreground">
              Chưa có đánh giá nào khớp bộ lọc
            </CardContent>
          </Card>
        ) : (
          filteredReviews.map((review) => {
            const reply = getReviewReply(review);
            return (
              <Card key={review.id} className="shadow-none">
                <CardContent className="p-4 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs text-muted-foreground">
                          #{review.id}
                        </span>
                        <span className="font-semibold text-sm">
                          {review.isAnonymous
                            ? 'Người mua ẩn danh'
                            : review.user?.name || `Khách hàng`}
                        </span>
                        <div className="flex items-center gap-0.5">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`h-3.5 w-3.5 ${
                                i < review.rating
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'text-muted-foreground/30'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Sản phẩm:{' '}
                        <b className="text-foreground">
                          {review.product?.name || `Product #${review.productId}`}
                        </b>{' '}
                        • {dayjs(review.createdAt).format('DD/MM/YYYY HH:mm')}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {reply ? (
                        <Badge className="bg-emerald-500/15 text-emerald-700" variant="secondary">
                          <CheckCircle2 className="mr-1 h-3 w-3" />
                          Đã phản hồi
                        </Badge>
                      ) : (
                        <Badge className="bg-amber-500/15 text-amber-700" variant="secondary">
                          <Clock className="mr-1 h-3 w-3" />
                          Chờ phản hồi
                        </Badge>
                      )}
                      {!reply && (
                        <Button
                          size="sm"
                          onClick={() => openReplyDialog(review)}
                        >
                          <MessageSquareReply className="mr-1.5 h-3.5 w-3.5" />
                          Trả lời
                        </Button>
                      )}
                    </div>
                  </div>

                  <p className="text-sm">
                    {review.message || (
                      <span className="italic text-muted-foreground">
                        (Không có nhận xét bằng chữ)
                      </span>
                    )}
                  </p>

                  {review.images && review.images.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {review.images.map((img, i) => (
                        <div
                          key={`${img}-${i}`}
                          className="relative h-16 w-16 rounded-md border overflow-hidden bg-muted"
                        >
                          <Image
                            src={img}
                            fill
                            alt={`review-${i}`}
                            className="object-cover"
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Existing Seller Reply */}
                  {reply && (
                    <div className="rounded-lg border bg-muted/40 p-3 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-primary">
                          Phản hồi của Shop
                        </span>
                        <div className="flex items-center gap-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-7 px-2 text-xs"
                            onClick={() => openReplyDialog(review)}
                          >
                            <Pencil className="mr-1 h-3 w-3" />
                            Sửa
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-7 px-2 text-xs text-destructive hover:text-destructive"
                            onClick={() => handleDeleteReply(reply.id)}
                          >
                            <Trash2 className="mr-1 h-3 w-3" />
                            Xóa
                          </Button>
                        </div>
                      </div>
                      <p className="text-xs text-foreground">{reply.comment}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {dayjs(reply.createdAt).format('DD/MM/YYYY HH:mm')}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-end gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={page <= 1 || isLoading}
          onClick={() => setPage((p) => Math.max(1, p - 1))}
        >
          <ChevronLeft className="h-4 w-4 mr-1" /> Trang trước
        </Button>
        <span className="text-xs font-medium px-2">Trang {page}</span>
        <Button
          variant="outline"
          size="sm"
          disabled={reviews.length < pageSize || isLoading}
          onClick={() => setPage((p) => p + 1)}
        >
          Trang sau <ChevronRight className="h-4 w-4 ml-1" />
        </Button>
      </div>

      {/* Reply Modal */}
      <Dialog open={replyModalOpen} onOpenChange={setReplyModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingReplyId ? 'Chỉnh sửa phản hồi' : 'Phản hồi đánh giá'}
            </DialogTitle>
            <DialogDescription>
              Tối đa 200 ký tự. Phản hồi sẽ hiển thị công khai dưới đánh giá của
              khách hàng.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmitReply} className="space-y-3">
            <Textarea
              rows={4}
              maxLength={200}
              placeholder="Cảm ơn bạn đã ủng hộ shop..."
              value={replyComment}
              onChange={(e) => setReplyComment(e.target.value)}
            />
            <div className="text-right text-[11px] text-muted-foreground">
              {replyComment.length}/200 ký tự
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setReplyModalOpen(false)}
                disabled={isSubmittingReply}
              >
                Hủy
              </Button>
              <Button type="submit" disabled={isSubmittingReply}>
                {isSubmittingReply ? 'Đang gửi...' : 'Gửi phản hồi'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
