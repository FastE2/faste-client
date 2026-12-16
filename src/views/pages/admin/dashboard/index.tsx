'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import { useTranslation } from 'react-i18next';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from 'recharts';
import {
  DollarSign,
  PackageCheck,
  ShoppingBag,
  Store,
  TrendingUp,
  Users,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import { formatCurrency } from '@/helpers/currency';
import { ReportDateRange } from '@/services/report.service';
import { useGetAdminDashboardSummary } from '@/hooks/api/queries/useReportQueries';
import { DashboardHeader } from '@/views/pages/sellercenter/dashboard/partials/dashboard-header';

const revenueChartConfig = {
  revenue: {
    label: 'Doanh thu',
    color: 'hsl(var(--primary))',
  },
};

const ordersChartConfig = {
  orders: {
    label: 'Đơn hàng',
    color: 'hsl(var(--chart-2))',
  },
};

export default function AdminDashboardPage() {
  const { t } = useTranslation();
  const [dateRange, setDateRange] = useState<ReportDateRange>('last7days');
  const [month, setMonth] = useState<number | undefined>(undefined);
  const [year, setYear] = useState<number | undefined>(undefined);

  const { data: summary, isLoading } = useGetAdminDashboardSummary({
    dateRange: month || year ? undefined : dateRange,
    month,
    year,
    limit: 5,
  });

  const overview = summary?.overview;
  const trendData = summary?.salesTrend || [];
  const topProductsData = useMemo(
    () => summary?.topProducts || [],
    [summary?.topProducts],
  );
  const topSellersData = useMemo(
    () => summary?.topSellers || [],
    [summary?.topSellers],
  );

  const maxSellerRevenue = useMemo(
    () => Math.max(...topSellersData.map((s) => s.totalRevenue), 1),
    [topSellersData],
  );
  const maxProductRevenue = useMemo(
    () => Math.max(...topProductsData.map((p) => p.totalRevenue), 1),
    [topProductsData],
  );

  const filterLabel = useMemo(() => {
    if (year && month) return `Tháng ${month}/${year}`;
    if (year) return `Năm ${year}`;
    switch (dateRange) {
      case 'today':
        return 'Hôm nay';
      case 'last7days':
        return '7 ngày qua';
      case 'last30days':
        return '30 ngày qua';
      case 'thisMonth':
        return 'Tháng này';
      case 'thisYear':
        return 'Năm nay';
      default:
        return '7 ngày qua';
    }
  }, [dateRange, month, year]);

  const kpiCards = [
    {
      title: 'Tổng doanh thu',
      value: isLoading ? '...' : formatCurrency(overview?.totalRevenue || 0),
      sub: `${(overview?.totalProductsSold || 0).toLocaleString()} sản phẩm đã bán`,
      icon: DollarSign,
      iconBg: 'bg-primary/10 text-primary',
    },
    {
      title: 'Tổng đơn hàng',
      value: isLoading ? '...' : (overview?.totalOrders || 0).toLocaleString(),
      sub: `${(overview?.totalReturns || 0).toLocaleString()} đơn hoàn trả`,
      icon: ShoppingBag,
      iconBg: 'bg-blue-500/10 text-blue-600',
    },
    {
      title: 'Khách hàng',
      value: isLoading ? '...' : (overview?.totalCustomers || 0).toLocaleString(),
      sub: 'Tài khoản người mua',
      icon: Users,
      iconBg: 'bg-emerald-500/10 text-emerald-600',
    },
    {
      title: 'Nhà bán hàng',
      value: isLoading ? '...' : (overview?.totalSellers || 0).toLocaleString(),
      sub: 'Cửa hàng đang hoạt động',
      icon: Store,
      iconBg: 'bg-violet-500/10 text-violet-600',
    },
  ];

  return (
    <div className="min-h-screen space-y-6">
      <DashboardHeader
        dateRange={dateRange}
        setDateRange={setDateRange}
        month={month}
        setMonth={setMonth}
        year={year}
        setYear={setYear}
      />

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.title} className="overflow-hidden">
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">{card.title}</p>
                    <p className="text-2xl font-bold tracking-tight">{card.value}</p>
                    <p className="text-xs text-muted-foreground">{card.sub}</p>
                  </div>
                  <div className={`rounded-xl p-2.5 ${card.iconBg}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-primary" />
                Biểu đồ doanh thu
              </CardTitle>
              <p className="text-xs text-muted-foreground mt-1">
                Khoảng thời gian: {filterLabel}
              </p>
            </div>
            <Badge variant="secondary">
              {formatCurrency(overview?.totalRevenue || 0)}
            </Badge>
          </CardHeader>
          <CardContent>
            {trendData.length === 0 ? (
              <div className="flex h-[280px] items-center justify-center text-sm text-muted-foreground">
                {t('common.noData', 'Chưa có dữ liệu trong khoảng thời gian này')}
              </div>
            ) : (
              <ChartContainer config={revenueChartConfig} className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trendData}>
                    <defs>
                      <linearGradient id="adminRevenueGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--color-revenue)" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="var(--color-revenue)" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis
                      dataKey="date"
                      tickLine={false}
                      axisLine={false}
                      tickMargin={8}
                      tickFormatter={(value) => {
                        const date = new Date(value);
                        return `${date.getDate()}/${date.getMonth() + 1}`;
                      }}
                      className="text-xs"
                    />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      tickMargin={8}
                      className="text-xs"
                      tickFormatter={(v) =>
                        v >= 1_000_000 ? `${(v / 1_000_000).toFixed(1)}M` : `${v}`
                      }
                    />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      stroke="var(--color-revenue)"
                      strokeWidth={2}
                      fill="url(#adminRevenueGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </ChartContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <PackageCheck className="h-4 w-4 text-blue-600" />
                Số lượng đơn hàng
              </CardTitle>
              <p className="text-xs text-muted-foreground mt-1">{filterLabel}</p>
            </div>
            <Badge variant="secondary">
              {(overview?.totalOrders || 0).toLocaleString()} đơn
            </Badge>
          </CardHeader>
          <CardContent>
            {trendData.length === 0 ? (
              <div className="flex h-[280px] items-center justify-center text-sm text-muted-foreground">
                {t('common.noData', 'Chưa có dữ liệu')}
              </div>
            ) : (
              <ChartContainer config={ordersChartConfig} className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis
                      dataKey="date"
                      tickLine={false}
                      axisLine={false}
                      tickMargin={8}
                      tickFormatter={(value) => {
                        const date = new Date(value);
                        return `${date.getDate()}/${date.getMonth() + 1}`;
                      }}
                      className="text-xs"
                    />
                    <YAxis tickLine={false} axisLine={false} tickMargin={8} className="text-xs" />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="orders" fill="var(--color-orders)" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Top Sellers & Top Products */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold">Top nhà bán hàng</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-sm text-muted-foreground">Đang tải...</div>
            ) : topSellersData.length === 0 ? (
              <div className="text-sm text-muted-foreground">
                {t('common.noData', 'Chưa có dữ liệu')}
              </div>
            ) : (
              <div className="space-y-4">
                {topSellersData.map((seller, idx) => {
                  const pct = Math.round((seller.totalRevenue / maxSellerRevenue) * 100);
                  return (
                    <div key={seller.shopId} className="space-y-1.5">
                      <div className="flex items-center gap-3">
                        <Badge variant={idx === 0 ? 'default' : 'secondary'} className="w-7 justify-center">
                          #{idx + 1}
                        </Badge>
                        <div className="w-10 h-10 rounded-full bg-muted flex-shrink-0 overflow-hidden relative">
                          {seller.logo ? (
                            <Image src={seller.logo} alt={seller.shopName} fill className="object-cover" />
                          ) : (
                            <div className="w-full h-full bg-slate-200" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{seller.shopName}</p>
                          <p className="text-xs text-muted-foreground">{seller.totalOrders} đơn hàng</p>
                        </div>
                        <div className="text-sm font-semibold">
                          {formatCurrency(seller.totalRevenue)}
                        </div>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                        <div
                          className="h-full rounded-full bg-primary transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold">Top sản phẩm bán chạy</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-sm text-muted-foreground">Đang tải...</div>
            ) : topProductsData.length === 0 ? (
              <div className="text-sm text-muted-foreground">
                {t('common.noData', 'Chưa có dữ liệu')}
              </div>
            ) : (
              <div className="space-y-4">
                {topProductsData.map((product, idx) => {
                  const pct = Math.round((product.totalRevenue / maxProductRevenue) * 100);
                  return (
                    <div key={product.productId} className="space-y-1.5">
                      <div className="flex items-center gap-3">
                        <Badge variant={idx === 0 ? 'default' : 'secondary'} className="w-7 justify-center">
                          #{idx + 1}
                        </Badge>
                        <div className="w-10 h-10 rounded bg-muted flex-shrink-0 overflow-hidden relative">
                          {product.image ? (
                            <Image src={product.image} alt={product.productName} fill className="object-cover" />
                          ) : (
                            <div className="w-full h-full bg-slate-200" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{product.productName}</p>
                          <p className="text-xs text-muted-foreground">Đã bán {product.totalSold}</p>
                        </div>
                        <div className="text-sm font-semibold">
                          {formatCurrency(product.totalRevenue)}
                        </div>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                        <div
                          className="h-full rounded-full bg-blue-500 transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
