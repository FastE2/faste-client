'use client';

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { AiMonitor } from '@/services/ai.service';

const number = (value: number) => value.toLocaleString('vi-VN');
const date = (value: string) =>
  new Date(value).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });
type Usage = AiMonitor['usage'];

export default function AiMonitorUsage({ usage }: { usage: Usage }) {
  const { summary } = usage;
  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        Từ {date(usage.from)} đến trước {date(usage.toExclusive)} ·{' '}
        {usage.timezone}
      </p>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {(
          [
            ['Lượt gọi mô hình', summary.calls],
            ['Token đầu vào', summary.inputTokens],
            ['Token đầu ra', summary.outputTokens],
            ['Tổng token', summary.totalTokens],
          ] as const
        ).map(([label, value]) => (
          <Card key={label}>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {label}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-semibold tabular-nums">
                {number(value)}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
      {(summary.missingInputCalls > 0 || summary.missingOutputCalls > 0) && (
        <p role="status" className="rounded-lg border bg-muted/40 p-4 text-sm">
          Có {number(summary.missingInputCalls)} lượt thiếu token đầu vào và{' '}
          {number(summary.missingOutputCalls)} lượt thiếu token đầu ra. Tổng
          token chỉ gồm dữ liệu đã ghi nhận.
        </p>
      )}
      <Card>
        <CardHeader>
          <CardTitle>Token theo thời gian</CardTitle>
        </CardHeader>
        <CardContent>
          {usage.timeline.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Chưa có dữ liệu trong kỳ đã chọn.
            </p>
          ) : (
            <>
              <div className="h-64" aria-hidden="true">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={usage.timeline}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis
                      dataKey="date"
                      tickFormatter={(value: string) =>
                        new Date(value).toLocaleString('vi-VN', {
                          timeZone: usage.timezone,
                          ...(usage.period === 'day'
                            ? { hour: '2-digit', minute: '2-digit' }
                            : { day: '2-digit', month: '2-digit' }),
                        })
                      }
                      tick={{ fontSize: 11 }}
                    />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip labelFormatter={(value) => date(String(value))} />
                    <Bar
                      dataKey="inputTokens"
                      name="Token đầu vào"
                      stackId="tokens"
                      fill="var(--chart-1)"
                    />
                    <Bar
                      dataKey="outputTokens"
                      name="Token đầu ra"
                      stackId="tokens"
                      fill="var(--chart-2)"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <details className="mt-4">
                <summary className="cursor-pointer text-sm">
                  Xem dữ liệu theo thời gian
                </summary>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Thời điểm (GMT+7)</TableHead>
                      <MetricHead />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {usage.timeline.map((row) => (
                      <TableRow key={row.date}>
                        <TableCell>{date(row.date)}</TableCell>
                        <MetricCells row={row} />
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </details>
            </>
          )}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Thống kê theo model</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Model</TableHead>
                <MetricHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {usage.byModel.map((row) => (
                <TableRow key={row.model ?? 'unknown'}>
                  <TableCell className="font-medium">
                    {row.model ?? 'Chưa xác định'}
                  </TableCell>
                  <MetricCells row={row} />
                </TableRow>
              ))}
              {usage.byModel.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="text-center text-muted-foreground"
                  >
                    Chưa có dữ liệu.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Người dùng sử dụng nhiều nhất</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Người dùng</TableHead>
                <MetricHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {usage.topUsers.map((row) => (
                <TableRow key={row.userId}>
                  <TableCell>
                    <p className="font-medium">
                      {row.name || `User #${row.userId}`}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      #{row.userId}
                      {row.email ? ` · ${row.email}` : ''}
                    </p>
                  </TableCell>
                  <MetricCells row={row} />
                </TableRow>
              ))}
              {usage.topUsers.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="text-center text-muted-foreground"
                  >
                    Chưa có dữ liệu.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

function MetricHead() {
  return (
    <>
      {[
        'Lượt gọi',
        'Token vào',
        'Token ra',
        'Tổng token',
        'Thiếu token vào',
        'Thiếu token ra',
      ].map((label) => (
        <TableHead key={label} className="text-right whitespace-nowrap">
          {label}
        </TableHead>
      ))}
    </>
  );
}
function MetricCells({ row }: { row: Usage['summary'] }) {
  return (
    <>
      {[
        row.calls,
        row.inputTokens,
        row.outputTokens,
        row.totalTokens,
        row.missingInputCalls,
        row.missingOutputCalls,
      ].map((value, index) => (
        <TableCell key={index} className="text-right tabular-nums">
          {number(value)}
        </TableCell>
      ))}
    </>
  );
}
