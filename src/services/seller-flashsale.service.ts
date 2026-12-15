import { API_ENDPOINT } from '@/configs/api';
import axiosInstance from '@/utils/axios';

export type TSellerFlashSaleStatus =
  | 'DRAFT'
  | 'SCHEDULED'
  | 'LIVE'
  | 'ENDED'
  | 'CANCELLED';

export type TSellerFlashSaleItem = {
  id: number;
  flashSaleId: number;
  skuId: number;
  flashPrice: number;
  stock: number;
  sold: number;
  sku?: {
    id: number;
    skuCode?: string;
    value?: string;
    price: number;
    stock?: number;
    image?: string;
    product?: {
      id: number;
      name: string;
      images?: string[];
    };
  };
};

export type TSellerFlashSale = {
  id: number;
  name: string;
  description: string;
  image: string;
  status: TSellerFlashSaleStatus;
  type: 'SELLER' | 'PLATFORM';
  startAt: string;
  endAt: string;
  createdAt?: string;
  updatedAt?: string;
  items?: TSellerFlashSaleItem[];
  _count?: { items?: number };
};

export type TSellerFlashSaleInput = {
  name: string;
  description: string;
  image: string;
  startAt: string;
  endAt: string;
  isDraft?: boolean;
};

export type TSellerFlashSaleItemInput = {
  skuId: number;
  flashPrice: number;
  stock: number;
};

export const getSellerFlashSales = async (params?: {
  page?: number;
  limit?: number;
  status?: string;
}) => {
  const res = await axiosInstance.get(`${API_ENDPOINT.FLASH_SALE.SELLER}`, {
    params,
  });
  return res.data;
};

export const getSellerFlashSaleById = async (id: number) => {
  const res = await axiosInstance.get(
    `${API_ENDPOINT.FLASH_SALE.SELLER}/${id}`,
  );
  return res.data;
};

export const createSellerFlashSale = async (data: TSellerFlashSaleInput) => {
  const res = await axiosInstance.post(
    `${API_ENDPOINT.FLASH_SALE.SELLER}`,
    data,
  );
  return res.data;
};

export const updateSellerFlashSale = async (
  id: number,
  data: Partial<TSellerFlashSaleInput>,
) => {
  const res = await axiosInstance.put(
    `${API_ENDPOINT.FLASH_SALE.SELLER}/${id}`,
    data,
  );
  return res.data;
};

export const updateSellerFlashSaleStatus = async (
  id: number,
  status: 'DRAFT' | 'SCHEDULED' | 'CANCELLED',
) => {
  const res = await axiosInstance.patch(
    `${API_ENDPOINT.FLASH_SALE.SELLER}/${id}/status`,
    { status },
  );
  return res.data;
};

export const addSellerFlashSaleItems = async (
  id: number,
  items: TSellerFlashSaleItemInput[],
) => {
  const res = await axiosInstance.post(
    `${API_ENDPOINT.FLASH_SALE.SELLER}/${id}/items`,
    items,
  );
  return res.data;
};

export const updateSellerFlashSaleItem = async (
  id: number,
  itemId: number,
  data: Partial<TSellerFlashSaleItemInput>,
) => {
  const res = await axiosInstance.put(
    `${API_ENDPOINT.FLASH_SALE.SELLER}/${id}/items/${itemId}`,
    data,
  );
  return res.data;
};

export const deleteSellerFlashSaleItem = async (id: number, itemId: number) => {
  const res = await axiosInstance.delete(
    `${API_ENDPOINT.FLASH_SALE.SELLER}/${id}/items/${itemId}`,
  );
  return res.data;
};
