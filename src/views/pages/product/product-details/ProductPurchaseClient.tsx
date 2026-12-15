'use client';

import { useCallback, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';

import { toastify } from '@/components/ToastNotification';
import { addToCart } from '@/services/cart.service';
import { useCartStore } from '@/stores/cart.store';
import { AddToCartSection } from './partials/AddToCartSection';
import { ImageGallery } from './partials/ImageGallery';
import { ProductInfo } from './partials/ProductInfo';
import { VariantSelector } from './partials/VariantSelector';
import { calculateTotalSold, findMatchingSKU } from './product-detail.helpers';
import type { ProductDetail, ProductSKU } from './product-detail.types';

type Props = {
  product: Pick<
    ProductDetail,
    | 'name'
    | 'basePrice'
    | 'rating'
    | 'ratingCount'
    | 'totalViews'
    | 'sold'
    | 'variants'
    | 'skus'
    | 'brand'
  >;
  images: string[];
};

const EMPTY_SKUS: ProductSKU[] = [];
const EMPTY_VARIANTS: NonNullable<ProductDetail['variants']> = [];

export default function ProductPurchaseClient({ product, images }: Props) {
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const { setTotalCartItem, totalCartItem } = useCartStore();
  const { t } = useTranslation();
  const router = useRouter();

  const skus = product.skus ?? EMPTY_SKUS;
  const variants = product.variants ?? EMPTY_VARIANTS;
  const totalSold = useMemo(() => calculateTotalSold(skus), [skus]);
  const matchedSku = useMemo(
    () => findMatchingSKU(skus, selected) as ProductSKU | null,
    [selected, skus],
  );

  const handleSelect = useCallback((variantName: string, option: string) => {
    setSelected((current) => {
      if (current[variantName] !== option) {
        return { ...current, [variantName]: option };
      }
      const next = { ...current };
      delete next[variantName];
      return next;
    });
  }, []);

  const addSkuToCart = async (redirectToCart = false) => {
    if (!matchedSku || isAdding) return;
    setIsAdding(true);
    try {
      const response = await addToCart({ skuId: matchedSku.id, quantity });
      if (response.success === true) {
        setTotalCartItem(totalCartItem + quantity);
        if (redirectToCart) {
          router.push('/cart');
        } else {
          toastify.success(
            t('common.status.success'),
            t('product.messages.addSuccess'),
          );
        }
      } else {
        toastify.info(
          t('common.status.info'),
          t('product.messages.somethingWrong'),
        );
      }
    } catch {
      toastify.error(
        t('common.status.error'),
        t('product.messages.addError'),
      );
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <section className="rounded-2xl border border-border/70 bg-card p-4 sm:p-6 shadow-xs">
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5 lg:sticky lg:top-24">
          <ImageGallery images={images} productName={product.name} />
        </div>
        <div className="lg:col-span-7 space-y-5">
          <ProductInfo
            product={product}
            matchedSku={matchedSku}
            totalSold={totalSold}
          />
          {skus.length > 0 && variants.length > 0 ? (
            <VariantSelector
              variants={variants}
              selected={selected}
              onSelect={handleSelect}
            />
          ) : null}
          <AddToCartSection
            matchedSku={matchedSku}
            quantity={quantity}
            setQuantity={setQuantity}
            onAddToCart={() => addSkuToCart(false)}
            onBuyNow={() => addSkuToCart(true)}
            variantsLength={variants.length}
            selectedLength={Object.keys(selected).length}
            isPending={isAdding}
          />
        </div>
      </div>
    </section>
  );
}
