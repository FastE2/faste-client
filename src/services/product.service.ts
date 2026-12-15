import { API_ENDPOINT } from '@/configs/api';
import { ApiResponse } from '@/types/api-response';
import { TBodyCreateProduct } from '@/types/product';
import axiosInstance from '@/utils/axios';
import axios from 'axios';
import { z } from 'zod';

export const getPublicProductSlugId = async (id: number) => {
  const productId = z.number().int().positive().parse(id);
  const res = await axios.get(
    `${API_ENDPOINT.MANAGE_PRODUCT.PRODUCT.PUBLIC}/${productId}`,
  );
  return z
    .object({ data: z.object({ slugId: z.string().min(1) }) })
    .parse(res.data).data.slugId;
};

// enpoint public
export const getAllProductsPublic = async (
  params: { page?: number; limit?: number } = { page: 1, limit: 12 },
) => {
  try {
    const res = await axios.get(
      `${API_ENDPOINT.MANAGE_PRODUCT.PRODUCT.PUBLIC}`,
      {
        params,
      },
    );

    return res.data;
  } catch (error) {
    throw error;
  }
};

export const getAllProductsPublicByShop = async (
  id: number,
  params: { page?: number; limit?: number } = { page: 1, limit: 12 },
): Promise<ApiResponse> => {
  try {
    const res = await axios.get(
      `${API_ENDPOINT.MANAGE_PRODUCT.PRODUCT.PUBLIC_SHOP}/${id}`,
      {
        params,
      },
    );

    return {
      status: 'success',
      message: 'Fetch product by shop success.',
      data: res.data.data,
      error: null,
      errorCode: null,
    };
  } catch (error: any) {
    throw error;
  }
};

export const getDetailProductPublicBySlug = async (slugId: string) => {
  try {
    const res = await axios.get(
      `${API_ENDPOINT.MANAGE_PRODUCT.PRODUCT.PUBLIC}/slug/${slugId}`,
    );

    return res.data;
  } catch (error) {
    throw error;
  }
};

export interface IGetProductsManageQueryParams {
  page?: number;
  limit?: number;
  name?: string;
  brandIds?: number[];
  categories?: number[];
  minPrice?: number;
  maxPrice?: number;
  createdById?: number;
  orderBy?: 'asc' | 'desc';
  sortBy?: 'createdAt' | 'price' | 'sale';
  status?: string;
  sku?: string;
  code?: string;
}

export const getAllProductPublicBySeller = async (
  params: IGetProductsManageQueryParams = { page: 1, limit: 15 },
) => {
  try {
    const res = await axiosInstance.get(
      `${API_ENDPOINT.MANAGE_PRODUCT.PRODUCT.INDEX}`,
      { params },
    );

    return res.data;
  } catch (error) {
    throw error;
  }
};

// enpoint for seller or admin
export const createProductBySeller = async (data: TBodyCreateProduct) => {
  try {
    const res = await axiosInstance.post(
      `${API_ENDPOINT.MANAGE_PRODUCT.PRODUCT.INDEX}`,
      data,
    );

    return res.data;
  } catch (error) {
    throw error;
  }
};

export const getProductById = async (id: string) => {
  try {
    const res = await axiosInstance.get(
      `${API_ENDPOINT.MANAGE_PRODUCT.PRODUCT.INDEX}/${id}`,
    );

    console.log('GET DETAILS', res.data);

    return res.data;
  } catch (error) {
    throw error;
  }
};

export const updateProductBySeller = async (
  id: string,
  data: Partial<TBodyCreateProduct>,
) => {
  try {
    const res = await axiosInstance.patch(
      `${API_ENDPOINT.MANAGE_PRODUCT.PRODUCT.INDEX}/${id}`,
      { data },
    );

    return res.data;
  } catch (error) {
    throw error;
  }
};

export const updateProductStatusBySeller = async (
  id: number | string,
  status: 'PUBLISHED' | 'DRAFT' | 'BANNED' | 'PENDING',
) => {
  const res = await axiosInstance.patch(
    `${API_ENDPOINT.MANAGE_PRODUCT.PRODUCT.INDEX}/${id}/status`,
    { status },
  );
  return res.data;
};

export const deleteProductBySeller = async (id: number | string) => {
  const res = await axiosInstance.delete(
    `${API_ENDPOINT.MANAGE_PRODUCT.PRODUCT.INDEX}/${id}`,
  );
  return res.data;
};
