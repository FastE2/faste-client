import { Plus } from 'lucide-react';
import { getDefaultWidgetViewConfig } from '@/configs/widget-template';
import { Widget } from '@/types/widget';

interface StoriesWidgetProps {
  widget: Widget;
}

const RING_COLORS = [
  'from-rose-500 to-orange-500',
  'from-sky-500 to-cyan-500',
  'from-emerald-500 to-teal-500',
  'from-amber-500 to-rose-500',
];

export default function StoriesWidget({ widget }: StoriesWidgetProps) {
  const defaults = getDefaultWidgetViewConfig(widget.type);
  const cfg = { ...defaults, ...(widget.viewConfig ?? {}) };
  const stories: Array<{ title: string }> = Array.isArray(cfg.items)
    ? cfg.items
    : defaults.items;

  return (
    <section className="rounded-2xl border border-border/70 bg-card p-4 shadow-xs">
      <div className="mb-3">
        <h3 className="text-sm font-bold text-foreground sm:text-base">
          {cfg.title || 'Bảng tin'}
        </h3>
      </div>
      <div className="flex gap-3 overflow-x-auto pb-1">
        {cfg.showAddButton && (
          <div className="flex shrink-0 flex-col items-center gap-1.5">
            <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-dashed border-border bg-muted/40">
              <Plus className="h-5 w-5 text-muted-foreground" />
            </div>
            <span className="text-xs text-muted-foreground">Thêm</span>
          </div>
        )}
        {stories.map((story, index) => (
          <div
            key={index}
            className="flex shrink-0 flex-col items-center gap-1.5"
          >
            <div
              className={`flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br ${RING_COLORS[index % RING_COLORS.length]} p-0.5`}
            >
              <div className="flex h-full w-full items-center justify-center rounded-full bg-card">
                <span className="text-xl">📸</span>
              </div>
            </div>
            <span className="w-16 truncate text-center text-xs font-medium leading-tight text-foreground">
              {story.title}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
