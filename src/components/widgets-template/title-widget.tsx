import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

import { DEFAULT_TITLE_VIEW_CONFIG } from '@/configs/widget-template';
import { cn } from '@/lib/utils';
import { TitleWidgetViewConfig, Widget } from '@/types/widget';

interface TitleWidgetProps {
  widget: Widget;
}

export default function TitleWidget({ widget }: TitleWidgetProps) {
  const rawConfig = (widget.viewConfig ?? {}) as Partial<TitleWidgetViewConfig>;
  const config: TitleWidgetViewConfig = {
    ...DEFAULT_TITLE_VIEW_CONFIG,
    ...rawConfig,
  };

  const align = config.align ?? 'left';
  const size = config.size ?? 'md';
  const hasAction = Boolean(config.actionLabel?.trim());

  const titleSizeClass = {
    sm: 'text-base sm:text-lg',
    md: 'text-lg sm:text-xl',
    lg: 'text-xl sm:text-2xl',
  }[size];

  const alignClass = {
    left: 'items-start text-left',
    center: 'items-center text-center',
    right: 'items-end text-right',
  }[align];

  return (
    <section className="rounded-2xl border border-border/70 bg-card px-5 py-4 shadow-xs">
      <div
        className={cn(
          'flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between',
          align === 'center' && 'sm:flex-col sm:items-center',
        )}
      >
        <div className={cn('flex min-w-0 flex-1 flex-col gap-1', alignClass)}>
          {config.badgeText?.trim() && (
            <span className="inline-flex w-fit items-center rounded-full bg-rose-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
              {config.badgeText}
            </span>
          )}

          <h3
            className={cn(
              'font-bold tracking-tight text-foreground',
              titleSizeClass,
            )}
          >
            {config.title?.trim() || DEFAULT_TITLE_VIEW_CONFIG.title}
          </h3>

          {config.subtitle?.trim() && (
            <p className="max-w-2xl text-xs text-muted-foreground sm:text-sm">
              {config.subtitle}
            </p>
          )}
        </div>

        {hasAction &&
          (config.actionUrl?.trim() ? (
            <Link
              href={config.actionUrl}
              className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-rose-600 hover:underline dark:text-rose-400 sm:text-sm"
            >
              {config.actionLabel}
              <ChevronRight className="h-4 w-4" />
            </Link>
          ) : (
            <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-rose-600 dark:text-rose-400 sm:text-sm">
              {config.actionLabel}
              <ChevronRight className="h-4 w-4" />
            </span>
          ))}
      </div>

      {config.showDivider && (
        <div
          className={cn(
            'mt-3 flex',
            align === 'center' && 'justify-center',
            align === 'right' && 'justify-end',
          )}
        >
          <span className="h-1 w-12 rounded-full bg-rose-600/80" />
        </div>
      )}
    </section>
  );
}
