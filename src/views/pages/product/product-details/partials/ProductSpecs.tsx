'use client';

import { memo } from 'react';
import { useTranslation } from 'react-i18next';
import { Tag, Award, MapPin, Package, ShoppingBag } from 'lucide-react';

type Props = {
  product: any;
  totalSold: number;
};

export const ProductSpecs = memo(({ product, totalSold }: Props) => {
  const { t } = useTranslation();

  const categoryName =
    product.categories?.[0]?.category?.name ||
    product.categories?.[0]?.name ||
    'Chưa phân loại';

  const totalStock = (product.skus ?? []).reduce(
    (sum: number, sku: any) => sum + Number(sku.quantity ?? sku.stock ?? 0),
    0,
  );

  const shipFrom = product.shop?.addressShip
    ? [
        product.shop.addressShip.address,
        product.shop.addressShip.divisionPath?.WARD,
        product.shop.addressShip.divisionPath?.DISTRICT,
        product.shop.addressShip.divisionPath?.CITY,
      ]
        .filter(Boolean)
        .join(', ')
    : 'Việt Nam';

  const specs = [
    { icon: Tag, label: 'Danh mục', value: categoryName },
    {
      icon: Award,
      label: t('navigation.brands'),
      value: product.brand?.name || 'Không có thương hiệu',
    },
    {
      icon: Package,
      label: t('product.remainingProducts'),
      value: `${totalStock.toLocaleString()} sản phẩm`,
    },
    {
      icon: ShoppingBag,
      label: t('product.sold'),
      value: `${(product.sold ?? totalSold).toLocaleString()} lượt bán`,
    },
    {
      icon: MapPin,
      label: t('product.shipFrom'),
      value: shipFrom,
    },
  ];

  return (
    <section className="rounded-2xl border border-border/70 bg-card p-5 sm:p-6 shadow-xs space-y-4">
      <h2 className="text-base font-semibold uppercase tracking-wide text-foreground">
        Chi tiết sản phẩm
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2.5">
        {specs.map((spec, idx) => {
          const IconComp = spec.icon;
          return (
            <div
              key={idx}
              className="flex items-start gap-3 rounded-lg bg-muted/30 px-3.5 py-2.5 text-sm"
            >
              <IconComp className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
              <span className="w-32 shrink-0 text-muted-foreground">
                {spec.label}
              </span>
              <span className="font-medium text-foreground break-words">
                {spec.value}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
});

ProductSpecs.displayName = 'ProductSpecs';
