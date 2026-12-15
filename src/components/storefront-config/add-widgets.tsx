'use client';

import { useState } from 'react';
import { Icon } from '@iconify/react';
import { Plus } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { availableWidgets, templateWidgets } from '@/configs/widget-template';
import { Widget } from '@/types/widget';

type AddWidgetsProps = {
  onAddWidget: (data: Omit<Widget, 'widgetIndex'>) => void;
};

export function AddWidgets({ onAddWidget }: AddWidgetsProps) {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-9 rounded-xl border-border/70 bg-transparent font-medium"
        >
          <Plus className="mr-1.5 h-4 w-4" />
          Thêm widget
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="flex flex-col sm:max-w-md">
        <SheetHeader className="border-b border-border/60 pb-4">
          <SheetTitle className="text-base font-bold">
            Thư viện Widget
          </SheetTitle>
          <SheetDescription className="text-xs">
            Chọn thành phần muốn thêm vào trang chủ gian hàng của bạn.
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 space-y-6 overflow-y-auto px-4 py-4">
          {availableWidgets.map((group) => (
            <div key={group.title} className="space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                {group.title}
              </h3>
              <div className="grid grid-cols-3 gap-2.5">
                {group.items.map((widget, index) => (
                  <button
                    key={`${widget.type}-${index}`}
                    type="button"
                    onClick={() => {
                      onAddWidget(templateWidgets[widget.type]);
                      setOpen(false);
                    }}
                    className="group flex flex-col items-center justify-center gap-2 rounded-xl border border-border/70 bg-card p-3 text-center transition-all hover:border-rose-500/50 hover:bg-rose-500/5"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-muted/70 text-foreground transition-colors group-hover:bg-rose-500/10 group-hover:text-rose-600 dark:group-hover:text-rose-400">
                      <Icon icon={widget.icon} width={22} height={22} />
                    </div>
                    <span className="line-clamp-2 text-[11px] font-medium leading-tight text-foreground">
                      {widget.title}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </SheetContent>
    </Sheet>
  );
}
