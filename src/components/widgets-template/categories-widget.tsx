import { getDefaultWidgetViewConfig } from '@/configs/widget-template';
import { cn } from '@/lib/utils';
import { Widget } from '@/types/widget';

interface CategoriesWidgetProps {
  widget: Widget;
}

export default function CategoriesWidget({ widget }: CategoriesWidgetProps) {
  const defaults = getDefaultWidgetViewConfig(widget.type);
  const cfg = { ...defaults, ...(widget.viewConfig ?? {}) };
  const items: Array<{ name: string; icon: string }> = Array.isArray(cfg.items)
    ? cfg.items
    : defaults.items;
  const columns = Number(cfg.columns) || 5;

  const gridColsClass =
    columns === 3
      ? 'grid-cols-3'
      : columns === 4
        ? 'grid-cols-2 sm:grid-cols-4'
        : columns === 6
          ? 'grid-cols-3 sm:grid-cols-6'
          : 'grid-cols-3 sm:grid-cols-5';

  return (
    <section className="rounded-2xl border border-border/70 bg-card p-4 shadow-xs">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-bold text-foreground sm:text-base">
          {cfg.title || 'Danh mục'}
        </h3>
      </div>
      <div className={cn('grid gap-3', gridColsClass)}>
        {items.map((category, index) => (
          <div
            key={index}
            className="flex flex-col items-center gap-1.5 rounded-xl border border-border/60 bg-muted/30 p-3 text-center transition-colors hover:border-rose-500/40"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-rose-500/10 text-xl">
              {category.icon || '🛍️'}
            </div>
            <span className="line-clamp-2 text-xs font-medium leading-tight text-foreground">
              {category.name}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
