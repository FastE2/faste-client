import Link from 'next/link';
import { ChevronRight, Home } from 'lucide-react';
import ProductDescription from './ProductDescription';
import ProductPurchaseClient from './ProductPurchaseClient';
import ProductReviewsDeferred from './ProductReviewsDeferred';
import { getLocalizedPath, getSiteUrl } from '@/lib/seo';
import { normalizeProductImages } from './product-detail.helpers';
import type {
  ProductDetailPageData,
  ProductReview,
} from './product-detail.types';
import { ProductRelated } from './partials/ProductRelated';
import { ProductSpecs } from './partials/ProductSpecs';
import { ShopInfo } from './partials/ShopInfo';

type Props = ProductDetailPageData & { locale: string };

export default function ProductDetails({
  product,
  relatedProducts,
  initialReviews,
  locale,
}: Props) {
  const skus = product.skus ?? [];
  const images = normalizeProductImages(product.images ?? [], skus);
  const totalSold = skus.reduce((total, sku) => total + (sku.sold ?? 0), 0);
  const canonicalUrl = new URL(
    getLocalizedPath(locale, `/product/${product.slugId}`),
    getSiteUrl(),
  ).toString();

  const primaryCategory = product.categories?.[0]?.category;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 pb-10">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-muted-foreground pt-2"
      >
        <Link
          href={getLocalizedPath(locale, '/')}
          className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
        >
          <Home className="h-3.5 w-3.5" />
          <span>Trang chủ</span>
        </Link>
        {primaryCategory?.name && (
          <>
            <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-60" />
            <span className="truncate max-w-[180px]">
              {primaryCategory.name}
            </span>
          </>
        )}
        <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-60" />
        <span className="font-medium text-foreground truncate max-w-[260px] sm:max-w-md">
          {product.name}
        </span>
      </nav>

      {/* Main Purchase Hero */}
      <ProductPurchaseClient
        images={images}
        product={{
          name: product.name,
          basePrice: product.basePrice,
          rating: product.rating,
          ratingCount: product.ratingCount,
          totalViews: product.totalViews,
          sold: product.sold,
          variants: product.variants ?? [],
          brand: product.brand,
          skus,
        }}
      />

      {/* Shop Info */}
      {product.shop ? <ShopInfo shop={product.shop} /> : null}

      {/* Product Specifications */}
      <ProductSpecs product={product} totalSold={totalSold} />

      {/* Product Description & Share */}
      <ProductDescription
        description={product.description}
        canonicalUrl={canonicalUrl}
      />

      {/* Reviews */}
      <ProductReviewsDeferred
        productId={Number(product.id)}
        rating={product.rating ?? 0}
        skus={skus}
        initialReviews={initialReviews as ProductReview[]}
      />

      {/* Related Products */}
      <ProductRelated products={relatedProducts} />
    </div>
  );
}
