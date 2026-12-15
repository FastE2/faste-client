'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatCurrencyWithExchange } from '@/utils';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks';
import React, { useCallback, useRef } from 'react';
import { CART_QUERY_PARAMS, useGetCart } from '@/hooks/api';
import { keepPreviousData } from '@tanstack/react-query';
import { useCartStore } from '@/stores/cart.store';

function CartPopover() {
  const { i18n, t } = useTranslation();
  const { user } = useAuth();
  const router = useRouter();
  const totalCartItemRef = useRef<number>(0);

  const { data, isLoading } = useGetCart(CART_QUERY_PARAMS, {
    select: (data) => data.data,
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    enabled: !!user,
    placeholderData: keepPreviousData,
  });

  const totalCartItemStore = useCartStore((s) => s.totalCartItem);
  if (!isLoading) {
    totalCartItemRef.current = totalCartItemStore;
  }

  const handleNavigateUtils = useCallback(
    (path: string) => {
      router.replace(path);
    },
    [router],
  );

  const itemCount = totalCartItemRef.current || 0;

  return (
    <div className="relative group">
      <Button
        asChild
        variant="ghost"
        size="icon"
        className="relative h-9 w-9 rounded-full text-foreground/80 hover:bg-muted hover:text-foreground transition-colors"
      >
        <Link href="/cart" aria-label="Giỏ hàng">
          <ShoppingBag className="h-4.5 w-4.5" />
          {data && itemCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white tabular-nums">
              {itemCount > 99 ? '99+' : itemCount}
            </span>
          )}
        </Link>
      </Button>

      {user && (
        <div className="absolute right-0 top-full pt-1.5 z-50 hidden w-88 group-hover:block">
          <div className="rounded-xl border border-border bg-popover p-3 shadow-xl text-popover-foreground space-y-3">
            <div className="flex items-center justify-between border-b border-border/60 pb-2">
              <span className="text-xs font-semibold text-foreground">
                {t('product.newAdded')}
              </span>
              <span className="text-[11px] text-muted-foreground">
                {itemCount} {t('cart.productsInCart')}
              </span>
            </div>

            {data && data.length > 0 ? (
              <div className="max-h-72 overflow-y-auto space-y-1">
                {data.map((ci: any, indexCi: number) => (
                  <div key={ci.shop.shopid + indexCi}>
                    {ci.cartItems.map((item: any, indexItem: number) => (
                      <div
                        key={indexCi + indexItem + item.id + item.sku.id}
                        className="flex items-center gap-2.5 rounded-lg p-1.5 hover:bg-muted transition-colors cursor-pointer"
                        onClick={() =>
                          handleNavigateUtils(
                            `/product/${item.sku.product.slugId}`,
                          )
                        }
                      >
                        <div className="relative h-11 w-11 rounded-md border border-border/60 overflow-hidden shrink-0 bg-muted">
                          <Image
                            fill
                            sizes="44px"
                            src={item.sku.product.images?.[0] ?? '/nftt-2.png'}
                            alt={item.sku.product.name}
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-medium truncate text-foreground">
                            {item.sku.product.name}
                          </p>
                          <p className="text-xs font-semibold text-rose-600 mt-0.5 tabular-nums">
                            {formatCurrencyWithExchange(item.sku.price, {
                              language: i18n.language as
                                | 'vi'
                                | 'en'
                                | 'cn'
                                | 'kr',
                            })}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-6 text-center text-xs text-muted-foreground">
                Giỏ hàng đang trống
              </div>
            )}

            <Link href="/cart" className="block pt-1">
              <Button
                size="sm"
                className="w-full rounded-lg bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
              >
                {t('cart.viewCart')}
              </Button>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export default CartPopover;
