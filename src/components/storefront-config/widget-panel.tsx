'use client';

import { useState } from 'react';
import {
  Eye,
  EyeOff,
  GripVertical,
  Layers,
  Plus,
  Settings2,
  Trash2,
} from 'lucide-react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Icon } from '@iconify/react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Switch } from '@/components/ui/switch';
import { widgetIconLabel } from '@/configs/template';
import { cn } from '@/lib/utils';
import { Widget } from '@/types/widget';
import { WidgetConfigDialog } from './widget-config-dialog';

interface WidgetPanelProps {
  widgets: Widget[];
  shopId?: number;
  onToggleWidget: (widgetId: string) => void;
  onReorderWidgets: (widgets: Widget[]) => void;
  onDeleteWidget: (widgetId: string) => void;
  onAddWidget: () => void;
  onUpdateWidgetConfig?: (
    widgetId: string,
    viewConfig: Record<string, any>,
  ) => Promise<boolean> | boolean | void;
}

export default function WidgetPanel({
  widgets,
  shopId,
  onToggleWidget,
  onReorderWidgets,
  onDeleteWidget,
  onAddWidget,
  onUpdateWidgetConfig,
}: WidgetPanelProps) {
  const [editingWidget, setEditingWidget] = useState<Widget | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const visibleCount = widgets.filter((w) => w.isVisible).length;

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = widgets.findIndex((w) => w.id === active.id);
      const newIndex = widgets.findIndex((w) => w.id === over.id);

      const reorderedWidgets = arrayMove(widgets, oldIndex, newIndex).map(
        (widget, index) => ({
          ...widget,
          widgetIndex: index,
        }),
      );

      onReorderWidgets(reorderedWidgets);
    }
  };

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border/70 px-4 py-3.5">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-rose-600 dark:text-rose-400" />
          <h2 className="text-sm font-bold text-foreground">Widget đang dùng</h2>
        </div>
        <Badge
          variant="secondary"
          className="rounded-full text-[11px] font-medium tabular-nums"
        >
          {visibleCount}/{widgets.length} đang hiện
        </Badge>
      </div>

      {/* Helper Hint */}
      <div className="border-b border-border/50 bg-muted/30 px-4 py-2 text-[11px] text-muted-foreground">
        Kéo thả <span className="font-medium text-foreground">⋮⋮</span> để sắp
        xếp hoặc bấm biểu tượng cài đặt để tinh chỉnh từng widget.
      </div>

      {/* Widget List */}
      <div className="min-h-0 flex-1">
        <ScrollArea className="h-full">
          {widgets.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
              <Layers className="mb-2 h-8 w-8 text-muted-foreground/50" />
              <p className="text-sm font-medium text-foreground">
                Chưa có widget nào
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Thêm widget mới để bắt đầu thiết kế trang chủ gian hàng.
              </p>
            </div>
          ) : (
            <div className="space-y-2 p-4">
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext
                  items={widgets.map((w) => w.id)}
                  strategy={verticalListSortingStrategy}
                >
                  {widgets.map((widget) => (
                    <SortableWidgetItem
                      key={widget.id}
                      widget={widget}
                      onToggle={() => onToggleWidget(widget.id)}
                      onDelete={() => onDeleteWidget(widget.id)}
                      onEdit={
                        onUpdateWidgetConfig
                          ? () => setEditingWidget(widget)
                          : undefined
                      }
                    />
                  ))}
                </SortableContext>
              </DndContext>
            </div>
          )}
        </ScrollArea>
      </div>

      {/* Quick Add Footer */}
      <div className="border-t border-border/70 p-4">
        <Button
          type="button"
          variant="outline"
          className="h-10 w-full rounded-xl border-border/70 bg-transparent font-medium hover:bg-muted/60"
          onClick={onAddWidget}
        >
          <Plus className="mr-1.5 h-4 w-4" />
          Thêm nhanh widget sản phẩm
        </Button>
      </div>

      {/* Universal Widget Config Dialog */}
      {onUpdateWidgetConfig && (
        <WidgetConfigDialog
          widget={editingWidget}
          shopId={shopId}
          onClose={() => setEditingWidget(null)}
          onSave={onUpdateWidgetConfig}
        />
      )}
    </div>
  );
}

interface WidgetItemProps {
  widget: Widget;
  onToggle: () => void;
  onDelete: () => void;
  onEdit?: () => void;
}

function SortableWidgetItem({
  widget,
  onToggle,
  onDelete,
  onEdit,
}: WidgetItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: widget.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.55 : 1,
  };

  const meta = widgetIconLabel[widget.type];
  const customTitle =
    typeof widget.viewConfig?.title === 'string' &&
    widget.viewConfig.title.trim()
      ? widget.viewConfig.title.trim()
      : null;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'group flex items-center gap-2 rounded-xl border border-border/70 bg-card p-2.5 transition-all hover:border-rose-500/40',
        !widget.isVisible && 'bg-muted/30 opacity-75',
      )}
    >
      {/* Drag Handle */}
      <button
        type="button"
        {...attributes}
        {...listeners}
        aria-label="Kéo để sắp xếp"
        className="cursor-grab touch-none rounded p-1 text-muted-foreground hover:text-foreground active:cursor-grabbing"
      >
        <GripVertical className="h-4 w-4" />
      </button>

      {/* Widget Icon */}
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted/80 text-foreground">
        <Icon
          icon={meta?.icon || widget.icon || 'solar:widget-linear'}
          width={18}
          height={18}
        />
      </div>

      {/* Widget Label */}
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-semibold text-foreground sm:text-sm">
          {customTitle || meta?.label || widget.label || widget.type}
        </p>
        <p className="flex items-center gap-1 text-[11px] text-muted-foreground">
          {widget.isVisible ? (
            <>
              <Eye className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
              Đang hiển thị
            </>
          ) : (
            <>
              <EyeOff className="h-3 w-3" />
              Đang ẩn
            </>
          )}
        </p>
      </div>

      {/* Edit Config Button (ALL widgets) */}
      {onEdit && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-8 w-8 shrink-0 rounded-lg text-muted-foreground hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400"
          aria-label="Chỉnh sửa cấu hình widget"
          onClick={onEdit}
        >
          <Settings2 className="h-4 w-4" />
        </Button>
      )}

      {/* Toggle Switch */}
      <Switch
        checked={widget.isVisible}
        onCheckedChange={onToggle}
        aria-label={`Bật tắt ${meta?.label || widget.type}`}
      />

      {/* Delete Button */}
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-8 w-8 shrink-0 rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
        aria-label="Xóa widget"
        onClick={onDelete}
      >
        <Trash2 className="h-4 w-4" />
      </Button>
    </div>
  );
}
