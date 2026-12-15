import { getDefaultWidgetViewConfig } from '@/configs/widget-template';
import { cn } from '@/lib/utils';
import { Widget, WidgetType } from '@/types/widget';

interface CollectionsWidgetProps {
  widget: Widget;
}

const GRADIENTS = [
  'from-rose-600 to-orange-500',
  'from-zinc-900 to-zinc-700',
  'from-emerald-600 to-teal-500',
  'from-sky-600 to-indigo-600',
];

export default function CollectionsWidget({ widget }: CollectionsWidgetProps) {
  const defaults = getDefaultWidgetViewConfig(widget.type);
  const cfg = { ...defaults, ...(widget.viewConfig ?? {}) };
  const items: Array<{ name: string; count: number }> = Array.isArray(cfg.items)
    ? cfg.items
    : defaults.items;
  const isCarousel = widget.type === WidgetType.COLLECTIONS_CAROUSEL;

  return (
    <section className="rounded-2xl border border-border/70 bg-card p-4 shadow-xs">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-foreground sm:text-base">
          {cfg.title || 'Bộ sưu tập'}
        </h3>
        {cfg.showViewAll !== false && (
          <span className="text-xs font-semibold text-rose-600 dark:text-rose-400">
            Xem tất cả
          </span>
        )}
      </div>

      <div
        className={cn(
          isCarousel ? 'flex gap-3 overflow-x-auto pb-1' : 'space-y-2.5',
        )}
      >
        {items.map((collection, index) => (
          <div
            key={index}
            className={cn(
              'relative h-24 overflow-hidden rounded-xl',
              isCarousel && 'w-64 shrink-0',
            )}
          >
            <div
              className={cn(
                'absolute inset-0 bg-gradient-to-r opacity-95',
                GRADIENTS[index % GRADIENTS.length],
              )}
            />
            <div className="relative flex h-full items-center justify-between p-4">
              <div className="min-w-0">
                <h4 className="truncate text-sm font-bold text-white">
                  {collection.name}
                </h4>
                <p className="mt-1 text-xs text-white/85 tabular-nums">
                  {collection.count} sản phẩm
                </p>
              </div>
              <span className="shrink-0 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-zinc-900">
                Xem ngay
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
