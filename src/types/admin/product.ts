export type TAdminProduct = {
  id: number;
  name: string;
  slugId: string;
  description?: string;
  basePrice: number;
  virtualPrice?: number;
  status: 'PUBLISHED' | 'DRAFT' | 'BANNED' | 'PENDING';
  images: string[];
  createdAt: string;
  updatedAt: string;
  shop?: {
    id: number;
    name: string;
    slug?: string;
  } | null;
  brand?: {
    id: number;
    name: string;
  } | null;
  categories?: {
    id: number;
    name: string;
  }[];
  skus?: {
    id?: number;
    skuCode?: string;
    value?: string;
    price: number;
    stock?: number;
    quantity?: number;
    image?: string;
  }[];
  totalSales?: number;
  stock?: number;
};

export type TAdminProductListParams = {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  shopId?: number;
  brandId?: number;
  categoryId?: number;
};

export type TAdminProductListResponse = {
  data: TAdminProduct[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};
