'use client';

import { memo } from 'react';
import InputNumberCustom from '@/components/InputNumberCustom';
import {
  ShoppingCart,
  Loader2,
  ShieldCheck,
  RotateCcw,
  Truck,
  Zap,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';

type Props = {
  matchedSku: any;
  quantity: number;
  setQuantity: (value: number) => void;
  onAddToCart: () => void;
  onBuyNow?: () => void;
  variantsLength: number;
  selectedLength: number;
  isPending?: boolean;
};

export const AddToCartSection = memo(
  ({
    matchedSku,
    quantity,
    setQuantity,
    onAddToCart,
    onBuyNow,
    variantsLength,
    selectedLength,
    isPending = false,
  }: Props) => {
    const needsVariantSelection =
      variantsLength > 0 && selectedLength < variantsLength;
    const isOutOfStock = matchedSku && matchedSku.quantity === 0;
    const isDisabled =
      isPending || !matchedSku || needsVariantSelection || isOutOfStock;
    const { t } = useTranslation();

    return (
      <div className="space-y-5 pt-2 border-t border-border/60">
        {/* Quantity */}
        <div className="flex flex-wrap items-center gap-4">
          <span className="text-sm font-medium text-muted-foreground min-w-[76px]">
            {t('common.quantity', 'Số lượng')}:
          </span>
          <InputNumberCustom
            setValue={setQuantity}
            value={quantity}
            max={matchedSku?.quantity}
          />
          {matchedSku ? (
            <span className="text-xs text-muted-foreground">
              <b className="text-foreground">{matchedSku.quantity}</b>{' '}
              {t('product.inStock')}
            </span>
          ) : needsVariantSelection ? (
            <span className="text-xs text-amber-600 dark:text-amber-400">
              Vui lòng chọn đủ phân loại hàng
            </span>
          ) : null}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            disabled={isDisabled}
            onClick={onAddToCart}
            aria-busy={isPending}
            className={`flex items-center justify-center gap-2 px-5 py-3 border rounded-xl font-medium text-sm transition-all flex-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              isDisabled
                ? 'bg-muted text-muted-foreground border-border cursor-not-allowed'
                : 'bg-rose-50 text-rose-600 border-rose-500 hover:bg-rose-100 dark:bg-rose-950/30 dark:text-rose-400 dark:hover:bg-rose-950/50 cursor-pointer'
            }`}
          >
            {isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <ShoppingCart className="w-4 h-4" />
            )}
            {t('product.addToCart')}
          </button>

          <button
            type="button"
            disabled={isDisabled}
            onClick={onBuyNow ?? onAddToCart}
            className={`flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm transition-all flex-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              isDisabled
                ? 'bg-muted text-muted-foreground cursor-not-allowed'
                : 'bg-rose-600 text-white hover:bg-rose-700 shadow-sm cursor-pointer'
            }`}
          >
            <Zap className="w-4 h-4" />
            {t('product.buyNow')}
          </button>
        </div>

        {/* Buyer Protection Perks */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
          <div className="flex items-center gap-2 rounded-lg bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
            <RotateCcw className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>Đổi trả miễn phí 7 ngày</span>
          </div>
          <div className="flex items-center gap-2 rounded-lg bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
            <ShieldCheck className="h-4 w-4 text-blue-600 shrink-0" />
            <span>Bảo vệ người mua 100%</span>
          </div>
          <div className="flex items-center gap-2 rounded-lg bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
            <Truck className="h-4 w-4 text-amber-600 shrink-0" />
            <span>Giao nhanh toàn quốc</span>
          </div>
        </div>
      </div>
    );
  },
);

AddToCartSection.displayName = 'AddToCartSection';
