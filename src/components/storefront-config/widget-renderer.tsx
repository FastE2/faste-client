'use client';

import BannerWidget from '@/components/widgets-template/banner-widget';
import CategoriesWidget from '@/components/widgets-template/categories-widget';
import CollectionsWidget from '@/components/widgets-template/collections-widget';
import DiscountWidget from '@/components/widgets-template/discount-widget';
import FlashSaleWidget from '@/components/widgets-template/flash-sale-widget';
import ProductsWidget from '@/components/widgets-template/products-widget';
import StoriesWidget from '@/components/widgets-template/stories-widget';
import TitleWidget from '@/components/widgets-template/title-widget';
import { Widget, WidgetType } from '@/types/widget';

interface WidgetRendererProps {
  widget: Widget;
  shopId?: number;
}

export default function WidgetRenderer({ widget, shopId }: WidgetRendererProps) {
  switch (widget.type) {
    case WidgetType.TITLE:
      return <TitleWidget widget={widget} />;
    case WidgetType.DISCOUNT:
      return <DiscountWidget widget={widget} />;
    case WidgetType.BANNER_CAROUSEL:
    case WidgetType.BANNER_GRID4:
      return <BannerWidget widget={widget} />;
    case WidgetType.CATEGORIES_CAROUSEL:
    case WidgetType.CATEGORIES_GRID:
      return <CategoriesWidget widget={widget} />;
    case WidgetType.PRODUCTS_ALL:
    case WidgetType.PRODUCTS_GRID:
    case WidgetType.PRODUCTS_RATING:
      return <ProductsWidget widget={widget} shopId={shopId ? shopId : null} />;
    case WidgetType.STORIES_CAROUSEL:
      return <StoriesWidget widget={widget} />;
    case WidgetType.FLASH_SALE:
      return <FlashSaleWidget widget={widget} />;
    case WidgetType.COLLECTIONS_VERTICAL:
    case WidgetType.COLLECTIONS_CAROUSEL:
      return <CollectionsWidget widget={widget} />;
    default:
      return null;
  }
}
