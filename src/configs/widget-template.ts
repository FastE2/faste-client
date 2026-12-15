import { TitleWidgetViewConfig, Widget, WidgetType } from '@/types/widget';

export const DEFAULT_TITLE_VIEW_CONFIG: TitleWidgetViewConfig = {
  title: 'Sản phẩm nổi bật của cửa hàng',
  subtitle:
    'Khám phá những sản phẩm mới nhất và ưu đãi hấp dẫn dành riêng cho bạn',
  align: 'left',
  size: 'md',
  badgeText: 'Nổi bật',
  showDivider: true,
  actionLabel: '',
  actionUrl: '',
};

export const DEFAULT_WIDGET_VIEW_CONFIGS: Record<
  WidgetType,
  Record<string, any>
> = {
  [WidgetType.TITLE]: DEFAULT_TITLE_VIEW_CONFIG,
  [WidgetType.BANNER_CAROUSEL]: {
    images: [
      'https://salt.tikicdn.com/cache/w750/ts/tikimsp/cb/3f/52/5ed5314cabc00d10d36c789df95b4348.png.webp',
    ],
    height: 360,
    autoplay: true,
    autoplayDelay: 3500,
  },
  [WidgetType.BANNER_GRID4]: {
    images: [
      'https://salt.tikicdn.com/cache/w750/ts/tikimsp/cb/3f/52/5ed5314cabc00d10d36c789df95b4348.png.webp',
      'https://salt.tikicdn.com/cache/w750/ts/tikimsp/cb/3f/52/5ed5314cabc00d10d36c789df95b4348.png.webp',
      'https://salt.tikicdn.com/cache/w750/ts/tikimsp/cb/3f/52/5ed5314cabc00d10d36c789df95b4348.png.webp',
      'https://salt.tikicdn.com/cache/w750/ts/tikimsp/cb/3f/52/5ed5314cabc00d10d36c789df95b4348.png.webp',
    ],
    height: 180,
  },
  [WidgetType.DISCOUNT]: {
    title: 'Mã giảm giá của cửa hàng',
    subtitle: 'Lưu mã để nhận ưu đãi khi thanh toán',
    maxItems: 4,
    showViewAll: true,
  },
  [WidgetType.CATEGORIES_CAROUSEL]: {
    title: 'Danh mục nổi bật',
    columns: 5,
    items: [
      { name: 'Điện thoại', icon: '📱' },
      { name: 'Laptop', icon: '💻' },
      { name: 'Tablet', icon: '📲' },
      { name: 'Phụ kiện', icon: '🎧' },
      { name: 'Đồng hồ', icon: '⌚' },
    ],
  },
  [WidgetType.CATEGORIES_GRID]: {
    title: 'Danh mục sản phẩm',
    columns: 4,
    items: [
      { name: 'Điện thoại', icon: '📱' },
      { name: 'Laptop', icon: '💻' },
      { name: 'Phụ kiện', icon: '🎧' },
      { name: 'Đồng hồ', icon: '⌚' },
    ],
  },
  [WidgetType.PRODUCTS_ALL]: {
    title: 'Sản phẩm nổi bật',
    limit: 8,
    columns: 4,
    showViewAll: true,
    sortBy: 'popular',
  },
  [WidgetType.PRODUCTS_GRID]: {
    title: 'Gợi ý cho bạn',
    limit: 8,
    columns: 4,
    showViewAll: true,
    sortBy: 'newest',
  },
  [WidgetType.PRODUCTS_RATING]: {
    title: 'Sản phẩm đánh giá cao',
    limit: 6,
    columns: 4,
    showViewAll: true,
    sortBy: 'popular',
  },
  [WidgetType.STORIES_CAROUSEL]: {
    title: 'Bảng tin cửa hàng',
    showAddButton: false,
    items: [
      { title: 'Sale 50%' },
      { title: 'Hàng mới' },
      { title: 'Review' },
      { title: 'Tips hay' },
    ],
  },
  [WidgetType.FLASH_SALE]: {
    title: 'FLASH SALE',
    countdownLabel: '02:45:30',
    showCountdown: true,
    showViewAll: true,
    limit: 6,
  },
  [WidgetType.COLLECTIONS_VERTICAL]: {
    title: 'Bộ sưu tập',
    showViewAll: true,
    items: [
      { name: 'Bộ sưu tập mùa hè', count: 45 },
      { name: 'Công nghệ mới nhất', count: 32 },
      { name: 'Phụ kiện hot', count: 28 },
    ],
  },
  [WidgetType.COLLECTIONS_CAROUSEL]: {
    title: 'Bộ sưu tập nổi bật',
    showViewAll: true,
    items: [
      { name: 'Bộ sưu tập mùa hè', count: 45 },
      { name: 'Công nghệ mới nhất', count: 32 },
      { name: 'Phụ kiện hot', count: 28 },
    ],
  },
};

export function getDefaultWidgetViewConfig(type: WidgetType) {
  return DEFAULT_WIDGET_VIEW_CONFIGS[type] ?? {};
}

export const templateWidgets: Record<
  WidgetType,
  Omit<Widget, 'widgetIndex'>
> = {
  [WidgetType.TITLE]: {
    id: '1',
    type: WidgetType.TITLE,
    label: 'Tiêu đề',
    icon: 'material-symbols:title',
    isVisible: true,
    viewConfig: DEFAULT_TITLE_VIEW_CONFIG,
  },
  [WidgetType.DISCOUNT]: {
    id: '2',
    type: WidgetType.DISCOUNT,
    label: 'Mã giảm giá',
    icon: 'streamline:discount-percent-coupon',
    isVisible: true,
  },
  [WidgetType.BANNER_CAROUSEL]: {
    id: '3',
    type: WidgetType.BANNER_CAROUSEL,
    label: 'Banner',
    icon: 'ph:slideshow',
    isVisible: true,
  },
  [WidgetType.CATEGORIES_CAROUSEL]: {
    id: '4',
    type: WidgetType.CATEGORIES_CAROUSEL,
    label: 'Danh mục',
    icon: 'material-symbols:category',
    isVisible: true,
  },
  [WidgetType.PRODUCTS_ALL]: {
    id: '5',
    type: WidgetType.PRODUCTS_ALL,
    label: 'Widget sản phẩm',
    icon: 'streamline-cyber:shopping-product',
    isVisible: true,
  },
  [WidgetType.STORIES_CAROUSEL]: {
    id: '6',
    type: WidgetType.STORIES_CAROUSEL,
    label: 'Bảng tin',
    icon: 'streamline-sharp:story-post',
    isVisible: true,
  },
  [WidgetType.FLASH_SALE]: {
    id: '7',
    type: WidgetType.FLASH_SALE,
    label: 'Flash Sale',
    icon: 'typcn:flash-outline',
    isVisible: false,
  },
  [WidgetType.COLLECTIONS_VERTICAL]: {
    id: '8',
    type: WidgetType.COLLECTIONS_VERTICAL,
    label: 'Bộ sưu tập',
    icon: 'material-symbols:collections-bookmark',
    isVisible: false,
  },
  [WidgetType.BANNER_GRID4]: {
    id: '9',
    type: WidgetType.BANNER_GRID4,
    label: 'Banner Grid 4',
    icon: 'mdi:grid-large',
    isVisible: false,
  },
  [WidgetType.CATEGORIES_GRID]: {
    id: '10',
    type: WidgetType.CATEGORIES_GRID,
    label: 'Danh mục lưới',
    icon: 'material-symbols:grid-view',
    isVisible: false,
  },
  [WidgetType.PRODUCTS_RATING]: {
    id: '11',
    type: WidgetType.PRODUCTS_RATING,
    label: 'Sản phẩm đánh giá',
    icon: 'material-symbols:star-rate',
    isVisible: false,
  },
  [WidgetType.PRODUCTS_GRID]: {
    id: '12',
    type: WidgetType.PRODUCTS_GRID,
    label: 'Sản phẩm lưới',
    icon: 'material-symbols:grid-on',
    isVisible: false,
  },
  [WidgetType.COLLECTIONS_CAROUSEL]: {
    id: '13',
    type: WidgetType.COLLECTIONS_CAROUSEL,
    label: 'Bộ sưu tập Carousel',
    icon: 'pixelarticons:more-horizontal',
    isVisible: false,
  },
};

export const availableWidgets = [
  {
    title: 'Title',
    items: [
      {
        title: 'Tiêu đề đơn',
        type: WidgetType.TITLE,
        icon: 'mdi:format-title',
      },
    ],
  },
  {
    title: 'Banner',
    items: [
      {
        title: 'Băng truyền < 4 ảnh',
        type: WidgetType.BANNER_CAROUSEL,
        icon: 'pixelarticons:more-horizontal',
      },
      {
        title: '4 hình dạng lắp ghép',
        type: WidgetType.BANNER_GRID4,
        icon: 'fluent:glance-horizontal-24-regular',
      },
    ],
  },
  {
    title: 'Categories',
    items: [
      {
        title: 'Danh mục dạng lưới',
        type: WidgetType.CATEGORIES_GRID,
        icon: 'mingcute:grid-line',
      },
      {
        title: 'Danh mục dạng băng truyền',
        type: WidgetType.CATEGORIES_CAROUSEL,
        icon: 'pixelarticons:more-horizontal',
      },
    ],
  },
  {
    title: 'Products',
    items: [
      {
        title: 'Tất cả sản phẩm',
        type: WidgetType.PRODUCTS_ALL,
        icon: 'rivet-icons:grid-horizontal',
      },
      {
        title: 'Xếp hạng sản phẩm',
        type: WidgetType.PRODUCTS_RATING,
        icon: 'tabler:chart-bar-popular',
      },
      {
        title: 'Sản phẩm dạng lưới',
        type: WidgetType.PRODUCTS_GRID,
        icon: 'mingcute:grid-line',
      },
    ],
  },
  {
    title: 'Stories',
    items: [
      {
        title: 'Tin dạng băng truyền',
        type: WidgetType.STORIES_CAROUSEL,
        icon: 'pixelarticons:more-horizontal',
      },
    ],
  },
  {
    title: 'Khuyến mãi',
    items: [
      {
        title: 'Flash Sale',
        type: WidgetType.FLASH_SALE,
        icon: 'mdi:flash',
      },
      {
        title: 'Discount',
        type: WidgetType.DISCOUNT,
        icon: 'mdi:tag',
      },
    ],
  },
  {
    title: 'Collections',
    items: [
      {
        title: 'Bộ sưu tập dạng bằng truyền',
        type: WidgetType.COLLECTIONS_CAROUSEL,
        icon: 'pixelarticons:more-horizontal',
      },
      {
        title: 'Bộ sưu tập dạng cột dọc',
        type: WidgetType.COLLECTIONS_VERTICAL,
        icon: 'fluent:align-stretch-horizontal-16-regular',
      },
    ],
  },
];
