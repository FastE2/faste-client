'use client';

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Sparkles, X } from 'lucide-react';

const PromoBar = () => {
  const { t } = useTranslation();
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className="bg-zinc-950 text-zinc-100 dark:bg-zinc-900 border-b border-white/10">
      <div className="container mx-auto max-w-7xl px-4">
        <div className="flex items-center justify-between gap-3 py-1.5 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white shrink-0">
              <Sparkles className="h-2.5 w-2.5" />
              Hot
            </span>
            <p className="truncate text-zinc-200">
              <span className="hidden sm:inline">{t('promo.freeDelivery')}</span>
              <span className="sm:hidden">{t('promo.off')}</span>
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden md:flex items-center gap-1.5 text-[11px] text-zinc-400">
              <span>{t('promo.untilEnd')}</span>
              <div className="flex items-center gap-1 font-mono text-white">
                <span className="rounded bg-white/10 px-1.5 py-0.5 font-semibold tabular-nums">
                  47{t('promo.days')[0]}
                </span>
                <span>:</span>
                <span className="rounded bg-white/10 px-1.5 py-0.5 font-semibold tabular-nums">
                  06{t('promo.hrs')[0]}
                </span>
                <span>:</span>
                <span className="rounded bg-white/10 px-1.5 py-0.5 font-semibold tabular-nums">
                  59{t('promo.min')[0]}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setDismissed(true)}
              aria-label="Đóng thanh khuyến mãi"
              className="rounded p-0.5 text-zinc-400 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PromoBar;
