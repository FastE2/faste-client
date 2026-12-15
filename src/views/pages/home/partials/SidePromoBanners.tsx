'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Flame,
  ShieldCheck,
  TicketPercent,
  Truck,
  X,
  ArrowRight,
  Sparkles,
  Zap,
} from 'lucide-react';

export default function SidePromoBanners() {
  const [showLeft, setShowLeft] = useState(true);
  const [showRight, setShowRight] = useState(true);

  return (
    <>
      {/* Left Floating Promo Banner */}
      {showLeft && (
        <aside
          aria-label="Quảng cáo khuyến mãi bên trái"
          className="hidden 2xl:block fixed left-3 min-[1720px]:left-5 top-1/2 -translate-y-1/2 z-30 w-[156px] min-[1680px]:w-[184px] min-[1840px]:w-[204px]"
        >
          <div className="relative group">
            <button
              type="button"
              aria-label="Đóng banner trái"
              onClick={() => setShowLeft(false)}
              className="absolute -top-2.5 -right-2.5 z-10 flex h-6 w-6 items-center justify-center rounded-full border border-border bg-background text-muted-foreground shadow-sm hover:text-foreground transition-colors cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>

            <Link
              href="/product?page=1&limit=20"
              className="flex flex-col justify-between rounded-2xl border border-rose-500/30 bg-gradient-to-b from-rose-600 via-rose-600 to-orange-500 p-4 text-white shadow-xl transition-transform duration-200 hover:-translate-y-1 min-h-[430px]"
            >
              <div className="space-y-3.5">
                <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider backdrop-blur-xs">
                  <Flame className="h-3.5 w-3.5 text-amber-300" />
                  Flash Sale
                </span>

                <div className="space-y-1.5">
                  <p className="text-xs font-medium text-rose-100 uppercase">
                    Siêu hội săn deal
                  </p>
                  <p className="text-2xl min-[1680px]:text-3xl font-extrabold leading-none tracking-tight">
                    GIẢM 50%
                  </p>
                  <p className="text-xs text-rose-100/90 leading-snug pt-0.5">
                    Ưu đãi sốc mỗi ngày, số lượng có hạn
                  </p>
                </div>

                <div className="space-y-2 pt-2">
                  <div className="flex items-center gap-2 rounded-xl bg-white/15 px-2.5 py-2 text-xs font-medium">
                    <TicketPercent className="h-4 w-4 shrink-0 text-amber-200" />
                    <span className="truncate">Voucher 100K</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-xl bg-white/15 px-2.5 py-2 text-xs font-medium">
                    <Truck className="h-4 w-4 shrink-0 text-amber-200" />
                    <span className="truncate">Freeship 0đ</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-xl bg-white/15 px-2.5 py-2 text-xs font-medium">
                    <Zap className="h-4 w-4 shrink-0 text-amber-200" />
                    <span className="truncate">Deal 0H • 12H</span>
                  </div>
                </div>
              </div>

              <div className="pt-5">
                <span className="flex w-full items-center justify-center gap-1.5 rounded-full bg-white py-2.5 text-xs font-bold text-rose-600 shadow-sm group-hover:bg-amber-50 transition-colors">
                  Săn ngay
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          </div>
        </aside>
      )}

      {/* Right Floating Promo Banner */}
      {showRight && (
        <aside
          aria-label="Quảng cáo khuyến mãi bên phải"
          className="hidden 2xl:block fixed right-3 min-[1720px]:right-5 top-1/2 -translate-y-1/2 z-30 w-[156px] min-[1680px]:w-[184px] min-[1840px]:w-[204px]"
        >
          <div className="relative group">
            <button
              type="button"
              aria-label="Đóng banner phải"
              onClick={() => setShowRight(false)}
              className="absolute -top-2.5 -left-2.5 z-10 flex h-6 w-6 items-center justify-center rounded-full border border-border bg-background text-muted-foreground shadow-sm hover:text-foreground transition-colors cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>

            <Link
              href="/shop"
              className="flex flex-col justify-between rounded-2xl border border-zinc-700 bg-gradient-to-b from-zinc-900 via-zinc-900 to-zinc-800 p-4 text-white shadow-xl transition-transform duration-200 hover:-translate-y-1 min-h-[430px]"
            >
              <div className="space-y-3.5">
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  FastE Mall
                </span>

                <div className="space-y-1.5">
                  <p className="text-xs font-medium text-zinc-400 uppercase">
                    Gian hàng uy tín
                  </p>
                  <p className="text-xl min-[1680px]:text-2xl font-extrabold leading-tight tracking-tight">
                    CHÍNH HÃNG 100%
                  </p>
                  <p className="text-xs text-zinc-400 leading-snug pt-0.5">
                    Bảo vệ người mua &amp; ưu đãi thành viên
                  </p>
                </div>

                <div className="space-y-2 pt-2">
                  <div className="flex items-center gap-2 rounded-xl bg-white/10 px-2.5 py-2 text-xs font-medium text-zinc-200">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" />
                    <span className="truncate">Đổi trả 7 ngày</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-xl bg-white/10 px-2.5 py-2 text-xs font-medium text-zinc-200">
                    <TicketPercent className="h-4 w-4 shrink-0 text-amber-300" />
                    <span className="truncate">Hoàn xu 10%</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-xl bg-white/10 px-2.5 py-2 text-xs font-medium text-zinc-200">
                    <Truck className="h-4 w-4 shrink-0 text-sky-400" />
                    <span className="truncate">Giao nhanh 2H</span>
                  </div>
                </div>
              </div>

              <div className="pt-5">
                <span className="flex w-full items-center justify-center gap-1.5 rounded-full bg-amber-400 py-2.5 text-xs font-bold text-zinc-950 shadow-sm group-hover:bg-amber-300 transition-colors">
                  Khám phá
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          </div>
        </aside>
      )}
    </>
  );
}
