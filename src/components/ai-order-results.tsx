'use client';

import Link from 'next/link';
import { statusToLabel } from '@/configs/order';
import type { AiOrder } from '@/services/ai.service';
import type { OrderStatus } from '@/types/order';

export function AiOrderResults({
  orders,
  locale,
}: {
  orders: AiOrder[];
  locale: string;
}) {
  return (
    <div
      className="mx-auto mb-7 max-w-2xl space-y-2"
      aria-label="Đơn hàng của bạn"
    >
      {orders.map((order) => (
        <Link
          key={order.id}
          href={`/${locale}/user/order/${order.id}`}
          className="block rounded-xl border border-white/15 bg-white/5 p-4 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[#00b8db]"
        >
          <div className="flex items-start justify-between gap-2">
            <span className="font-semibold text-[#00b8db]">
              Đơn hàng #{order.id}
            </span>
            <span className="text-xs text-muted-foreground">
              {statusToLabel(order.status as OrderStatus)}
            </span>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            {new Date(order.created_at).toLocaleString('vi-VN')} ·{' '}
            {order.payment_method}
          </p>
          <div className="mt-3 space-y-1.5 text-sm">
            {order.items.map((item, index) => (
              <div key={index} className="flex justify-between gap-3">
                <span className="min-w-0">
                  <span className="line-clamp-1">
                    {item.product_name} ×{item.quantity}
                  </span>
                  {item.attributes && (
                    <span className="block truncate text-xs text-muted-foreground">
                      {Object.values(item.attributes).join(' · ')}
                    </span>
                  )}
                </span>
                <span className="shrink-0 tabular-nums">
                  {(item.unit_price * item.quantity).toLocaleString('vi-VN')} ₫
                </span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-right text-sm font-semibold">
            Tổng:{' '}
            {order.items
              .reduce((sum, item) => sum + item.unit_price * item.quantity, 0)
              .toLocaleString('vi-VN')}{' '}
            ₫
          </p>
          <p className="mt-2 text-xs text-[#00b8db]">Xem chi tiết đơn hàng →</p>
        </Link>
      ))}
    </div>
  );
}
