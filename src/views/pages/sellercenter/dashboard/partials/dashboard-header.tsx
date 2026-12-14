"use client"

import { Download } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useTranslation } from 'react-i18next';
import { ReportDateRange } from '@/services/report.service';

interface DashboardHeaderProps {
  dateRange?: ReportDateRange;
  setDateRange?: (range: ReportDateRange) => void;
  month?: number;
  setMonth?: (month: number | undefined) => void;
  year?: number;
  setYear?: (year: number | undefined) => void;
}

export function DashboardHeader({
  dateRange,
  setDateRange,
  month,
  setMonth,
  year,
  setYear,
}: DashboardHeaderProps) {
  const { t } = useTranslation();
  const currentYear = new Date().getFullYear();
  const yearOptions = Array.from({ length: 5 }, (_, idx) => currentYear - idx);

  return (
    <header className="border-b bg-card rounded-2xl">
      <div className="container mx-auto flex flex-wrap items-center justify-between gap-3 p-6">
        <h1 className="text-2xl font-semibold text-balance">
          {t('sellercenter.common.ecommerceDashboard')}
        </h1>

        <div className="flex flex-wrap items-center gap-3">
          {setDateRange && (
            <select
              value={year || month ? '' : dateRange || 'last7days'}
              onChange={(e) => {
                const val = e.target.value as ReportDateRange;
                if (!val) return;
                setMonth?.(undefined);
                setYear?.(undefined);
                setDateRange(val);
              }}
              className="flex items-center gap-2 rounded-lg border bg-background px-4 py-2 text-sm focus:outline-none"
            >
              {(year || month) && <option value="">Theo tháng/năm</option>}
              <option value="today">Hôm nay</option>
              <option value="last7days">7 ngày qua</option>
              <option value="last30days">30 ngày qua</option>
              <option value="thisMonth">Tháng này</option>
              <option value="thisYear">Năm nay</option>
            </select>
          )}

          {setMonth && (
            <select
              value={month ?? ''}
              onChange={(e) => {
                const val = e.target.value ? Number(e.target.value) : undefined;
                setMonth(val);
                if (val && !year) setYear?.(currentYear);
              }}
              className="flex items-center gap-2 rounded-lg border bg-background px-4 py-2 text-sm focus:outline-none"
            >
              <option value="">Tất cả tháng</option>
              {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                <option key={m} value={m}>
                  Tháng {m}
                </option>
              ))}
            </select>
          )}

          {setYear && (
            <select
              value={year ?? ''}
              onChange={(e) => {
                const val = e.target.value ? Number(e.target.value) : undefined;
                setYear(val);
                if (!val) {
                  setMonth?.(undefined);
                  setDateRange?.('last7days');
                }
              }}
              className="flex items-center gap-2 rounded-lg border bg-background px-4 py-2 text-sm focus:outline-none"
            >
              <option value="">Tất cả năm</option>
              {yearOptions.map((y) => (
                <option key={y} value={y}>
                  Năm {y}
                </option>
              ))}
            </select>
          )}

          <Button variant="default" size="default" className="gap-2">
            <Download className="h-4 w-4" />
            {t('sellercenter.common.download')}
          </Button>
        </div>
      </div>
    </header>
  );
}
