export enum WidgetType {
  TITLE = 'TITLE',
  BANNER_CAROUSEL = 'BANNER_CAROUSEL',
  BANNER_GRID4 = 'BANNER_GRID4',

  CATEGORIES_GRID = 'CATEGORIES_GRID',
  CATEGORIES_CAROUSEL = 'CATEGORIES_CAROUSEL',

  PRODUCTS_ALL = 'PRODUCTS_ALL',
  PRODUCTS_RATING = 'PRODUCTS_RATING',
  PRODUCTS_GRID = 'PRODUCTS_GRID',

  STORIES_CAROUSEL = 'STORIES_CAROUSEL',

  FLASH_SALE = 'FLASH_SALE',
  DISCOUNT = 'DISCOUNT',

  COLLECTIONS_CAROUSEL = 'COLLECTIONS_CAROUSEL',
  COLLECTIONS_VERTICAL = 'COLLECTIONS_VERTICAL',
}

export interface TitleWidgetViewConfig {
  title: string;
  subtitle?: string;
  align?: 'left' | 'center' | 'right';
  size?: 'sm' | 'md' | 'lg';
  badgeText?: string;
  showDivider?: boolean;
  actionLabel?: string;
  actionUrl?: string;
}

export interface Widget {
  id: string;
  type: WidgetType;
  label: string;
  icon: string;
  isVisible: boolean;
  widgetIndex: number;
  viewConfig?: Record<string, any> | null;
}

export interface StoreConfig {
  shopId?: number;
  shopSlug?: string;
  storeName: string;
  storeAvatar: string;
  storeBanner?: string;
  followers: number;
  ratingStar?: number;
  itemCount?: number;
  theme?: string;
  widgets: Widget[];
}

export type AddWidgetBodyType = {
  templateId: number;
  refViewId: number;
  type:
    | 'TITLE'
    | 'BANNER_CAROUSEL'
    | 'BANNER_GRID4'
    | 'CATEGORIES_GRID'
    | 'CATEGORIES_CAROUSEL'
    | 'PRODUCTS_ALL'
    | 'PRODUCTS_RATING'
    | 'PRODUCTS_GRID'
    | 'STORIES_CAROUSEL'
    | 'FLASH_SALE'
    | 'DISCOUNT'
    | 'COLLECTIONS_CAROUSEL'
    | 'COLLECTIONS_VERTICAL';
  isVisible: boolean;
  widgetIndex: number;
  name?: string | null | undefined;
  viewConfig?: any;
};

export type updateManyWidgetPayload = {
  widgets: {
    id: number;
    widgetIndex?: number | undefined;
    name?: string | null | undefined;
    type:
      | 'TITLE'
      | 'BANNER_CAROUSEL'
      | 'BANNER_GRID4'
      | 'CATEGORIES_GRID'
      | 'CATEGORIES_CAROUSEL'
      | 'PRODUCTS_ALL'
      | 'PRODUCTS_RATING'
      | 'PRODUCTS_GRID'
      | 'STORIES_CAROUSEL'
      | 'FLASH_SALE'
      | 'DISCOUNT'
      | 'COLLECTIONS_CAROUSEL'
      | 'COLLECTIONS_VERTICAL';
    isVisible?: boolean | undefined;
    viewConfig?: any;
  }[];
};
