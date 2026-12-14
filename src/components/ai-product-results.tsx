'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { AiProduct } from '@/services/ai.service';
import { getPublicProductSlugId } from '@/services/product.service';

export function AiProductResults({
  products,
  locale,
}: {
  products: AiProduct[];
  locale: string;
}) {
  return (
    <div
      className="mx-auto mb-7 max-w-2xl space-y-2"
      aria-label="Sản phẩm tìm được"
    >
      {products.map((product) => (
        <AiProductCard key={product.id} product={product} locale={locale} />
      ))}
    </div>
  );
}

function AiProductCard({
  product,
  locale,
}: {
  product: AiProduct;
  locale: string;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const image = product.images.find((url) => /^https?:\/\//.test(url));

  async function openProduct() {
    if (pending) return;
    setPending(true);
    setError('');
    try {
      const slugId =
        product.slugId || (await getPublicProductSlugId(product.id));
      router.push(`/${locale}/product/${encodeURIComponent(slugId)}`);
    } catch {
      setError('Không thể mở sản phẩm. Vui lòng thử lại.');
      setPending(false);
    }
  }

  return (
    <div className="rounded-xl border border-white/15 bg-white/5 p-3">
      <button
        type="button"
        onClick={openProduct}
        disabled={pending}
        className="flex w-full gap-3 rounded-lg text-left hover:opacity-80 focus-visible:outline-2 focus-visible:outline-[#00b8db] disabled:opacity-60"
        aria-label={`Xem chi tiết ${product.name}`}
      >
        <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-white/10">
          {image ? (
            <Image
              src={image}
              alt=""
              fill
              sizes="64px"
              className="object-contain"
            />
          ) : (
            <span className="flex h-full items-center justify-center text-xs text-muted-foreground">
              Chưa có ảnh
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="line-clamp-2 text-sm font-medium leading-5">
            {product.name}
          </p>
          <p className="mt-1 text-sm font-semibold text-[#00b8db]">
            {product.base_price.toLocaleString('vi-VN')} ₫
          </p>
          <p className="text-xs text-muted-foreground">
            {pending ? 'Đang mở sản phẩm…' : 'Xem chi tiết sản phẩm'}
          </p>
        </div>
      </button>
      <Link
        href={`/${locale}/shop/${encodeURIComponent(product.shop.slug)}`}
        className="mt-2 inline-block text-xs text-muted-foreground underline-offset-2 hover:text-[#00b8db] hover:underline focus-visible:outline-2 focus-visible:outline-[#00b8db]"
      >
        Xem cửa hàng {product.shop.name}
      </Link>
      {error && (
        <p role="alert" className="mt-2 text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
