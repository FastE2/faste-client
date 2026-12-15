'use client';

import { memo } from 'react';
import { Check } from 'lucide-react';

type TVariant = {
  value: string;
  options: string[];
};

type Props = {
  variants: TVariant[];
  selected: Record<string, string>;
  onSelect: (variantName: string, option: string) => void;
};

export const VariantSelector = memo(
  ({ variants, selected, onSelect }: Props) => {
    if (!variants || variants.length === 0) return null;

    return (
      <div className="space-y-4 pt-1">
        {variants.map((variant, index) => (
          <div key={index} className="space-y-2">
            <div className="flex items-center gap-2 text-sm">
              <h3 className="font-medium text-muted-foreground">
                {variant.value}:
              </h3>
              {selected[variant.value] && (
                <span className="font-semibold text-foreground">
                  {selected[variant.value]}
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {variant.options.map((opt) => {
                const isActive = selected[variant.value] === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => onSelect(variant.value, opt)}
                    className={`relative inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-sm transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                      isActive
                        ? 'border-rose-500 bg-rose-50 text-rose-700 font-medium shadow-xs dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-500'
                        : 'border-border bg-background text-foreground hover:border-foreground/40 hover:bg-muted/40'
                    }`}
                  >
                    {isActive && <Check className="h-3.5 w-3.5 shrink-0" />}
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    );
  },
);

VariantSelector.displayName = 'VariantSelector';
