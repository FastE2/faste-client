'use client';

import { FormEvent, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { Activity, CheckCircle2, RefreshCw, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  AiMonitorQuery,
  aiMonitorQuerySchema,
  getAiMonitor,
} from '@/services/ai.service';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import AiMonitorUsage from './usage';
import MonitorUserSelect from './user-select';
import { useAuthStore } from '@/stores/auth.store';

export default function AiMonitorPage() {
  const user = useAuthStore((state) => state.user);
  const [params, setParams] = useState<AiMonitorQuery>({
    period: 'month',
    limit: 10,
  });
  const [period, setPeriod] = useState('month');
  const [selectedUserId, setSelectedUserId] = useState<number>();
  const [filterError, setFilterError] = useState('');
  const { data, error, isError, isPending, isFetching, refetch } = useQuery({
    queryKey: ['ai-monitor', user?.id, params],
    queryFn: () => getAiMonitor(params),
    enabled: user?.role.name === 'ADMIN',
    refetchInterval: 30_000,
    refetchIntervalInBackground: false,
    staleTime: 0,
    retry: false,
  });
  const current = isError ? undefined : data;
  const up = current?.status === 'up';

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const result = aiMonitorQuerySchema.safeParse({
      period,
      date: String(form.get('date') || '') || undefined,
      model: String(form.get('model') || '').trim() || undefined,
      userId: selectedUserId,
      limit: Number(form.get('limit')),
    });
    if (!result.success) {
      setFilterError(
        'Bộ lọc không hợp lệ. Kiểm tra ngày và giới hạn từ 1 đến 100.',
      );
      return;
    }
    setFilterError('');
    setParams(result.data);
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Monitor AI</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Theo dõi dịch vụ AI và lượng token sử dụng. Tự cập nhật mỗi 30 giây
            khi mở trang.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => refetch()}
          disabled={isFetching || user?.role.name !== 'ADMIN'}
        >
          <RefreshCw className={`size-4 ${isFetching ? 'animate-spin' : ''}`} />
          {isFetching ? 'Đang kiểm tra…' : 'Kiểm tra lại'}
        </Button>
      </div>
      <form
        onSubmit={applyFilters}
        className="grid items-end gap-4 rounded-xl border bg-card p-4 sm:grid-cols-2 xl:grid-cols-6"
      >
        <div className="space-y-2">
          <Label htmlFor="ai-period">Kỳ thống kê</Label>
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger id="ai-period" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[
                ['day', 'Ngày'],
                ['week', 'Tuần'],
                ['month', 'Tháng'],
                ['year', 'Năm'],
              ].map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="ai-date">Ngày trong kỳ</Label>
          <Input id="ai-date" name="date" type="date" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="ai-model">Model</Label>
          <Input
            id="ai-model"
            name="model"
            placeholder="Tất cả model"
            maxLength={100}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="ai-user">Người dùng</Label>
          <MonitorUserSelect
            value={selectedUserId}
            onChange={setSelectedUserId}
            adminId={user?.role.name === 'ADMIN' ? user.id : undefined}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="ai-limit">Top người dùng</Label>
          <Input
            id="ai-limit"
            name="limit"
            type="number"
            min={1}
            max={100}
            step={1}
            defaultValue={10}
            required
          />
        </div>
        <Button type="submit" disabled={isFetching}>
          Áp dụng bộ lọc
        </Button>
        {filterError && (
          <p
            role="alert"
            className="text-sm text-destructive sm:col-span-2 xl:col-span-6"
          >
            {filterError}
          </p>
        )}
      </form>
      {isError && (
        <div
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
        >
          {isAxiosError(error) && error.response?.status === 403
            ? 'Bạn không có quyền xem monitor AI.'
            : 'Không thể lấy trạng thái AI. Vui lòng kiểm tra kết nối và thử lại.'}
        </div>
      )}
      <div className="grid gap-4 md:grid-cols-3" aria-busy={isFetching}>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Trạng thái dịch vụ
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div
              role="status"
              className="flex items-center gap-2 text-xl font-semibold"
            >
              {current ? (
                up ? (
                  <CheckCircle2 className="size-5 text-emerald-600" />
                ) : (
                  <XCircle className="size-5 text-destructive" />
                )
              ) : (
                <Activity className="size-5 text-muted-foreground" />
              )}
              {current
                ? up
                  ? 'Đang hoạt động'
                  : 'Không khả dụng'
                : isPending
                  ? 'Đang kiểm tra…'
                  : 'Chưa xác định'}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Độ trễ kiểm tra
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold tabular-nums">
              {current ? `${current.latencyMs} ms` : '—'}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Lần kiểm tra gần nhất
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-medium">
              {current ? (
                <time dateTime={current.checkedAt}>
                  {new Date(current.checkedAt).toLocaleString('vi-VN')}
                </time>
              ) : (
                '—'
              )}
            </p>
          </CardContent>
        </Card>
      </div>
      {current?.status === 'down' && (
        <p
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
        >
          Backend không kết nối được dịch vụ AI hoặc dịch vụ trả về trạng thái
          không khỏe. Chat AI có thể tạm thời không sử dụng được.
        </p>
      )}
      {current && <AiMonitorUsage usage={current.usage} />}
      <p className="text-xs text-muted-foreground">
        Kiểm tra kết nối và phản hồi health của dịch vụ AI; chưa đo thời gian
        tạo câu trả lời của mô hình.
      </p>
    </div>
  );
}
