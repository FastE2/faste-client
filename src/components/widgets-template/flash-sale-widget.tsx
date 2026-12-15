import { Clock, Zap } from 'lucide-react';
import { getDefaultWidgetViewConfig } from '@/configs/widget-template';
import { Widget } from '@/types/widget';

interface FlashSaleWidgetProps {
  widget: Widget;
}

const SAMPLE_PRODUCTS = [
  {
    name: 'AirPods Pro 2',
    price: '4.990.000',
    oldPrice: '6.990.000',
    discount: '-29%',
    stock: 65,
  },
  {
    name: 'Apple Watch S9',
    price: '8.990.000',
    oldPrice: '11.990.000',
    discount: '-25%',
    stock: 42,
  },
  {
    name: 'Loa Bluetooth Mini',
    price: '890.000',
    oldPrice: '1.290.000',
    discount: '-31%',
    stock: 78,
  },
];

export default function FlashSaleWidget({ widget }: FlashSaleWidgetProps) {
  const defaults = getDefaultWidgetViewConfig(widget.type);
  const cfg = { ...defaults, ...(widget.viewConfig ?? {}) };

  return (
    <section className="rounded-2xl bg-gradient-to-r from-rose-600 to-orange-500 p-4 shadow-xs">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h3 className="inline-flex items-center gap-1 text-sm font-bold text-white sm:text-base">
            <Zap className="h-4 w-4 fill-amber-300 text-amber-300" />
            {cfg.title || 'FLASH SALE'}
          </h3>
          {cfg.showCountdown !== false && (
            <div className="flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-0.5 backdrop-blur-xs">
              <Clock className="h-3 w-3 text-white" />
              <span className="font-mono text-xs font-semibold text-white tabular-nums">
                {cfg.countdownLabel || '02:45:30'}
              </span>
            </div>
          )}
        </div>
        {cfg.showViewAll !== false && (
          <span className="text-xs font-semibold text-white/95">
            Xem tất cả
          </span>
        )}
      </div>

      <div className="flex gap-2.5 overflow-x-auto pb-1">
        {SAMPLE_PRODUCTS.map((product, index) => (
          <div
            key={index}
            className="w-36 shrink-0 overflow-hidden rounded-xl bg-card shadow-xs"
          >
            <div className="relative flex aspect-square items-center justify-center bg-muted/60">
              <span className="text-3xl">🎧</span>
              <span className="absolute left-1.5 top-1.5 rounded-md bg-rose-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                {product.discount}
              </span>
            </div>
            <div className="p-2.5">
              <h4 className="line-clamp-2 text-xs font-medium leading-tight text-foreground">
                {product.name}
              </h4>
              <div className="mt-1.5">
                <p className="text-xs font-bold text-rose-600 dark:text-rose-400 tabular-nums">
                  ₫{product.price}
                </p>
                <p className="text-[11px] text-muted-foreground line-through tabular-nums">
                  ₫{product.oldPrice}
                </p>
              </div>
              <div className="mt-1.5 flex items-center gap-1">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-rose-600"
                    style={{ width: `${product.stock}%` }}
                  />
                </div>
                <span className="text-[10px] text-muted-foreground tabular-nums">
                  {product.stock}%
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
