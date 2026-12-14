import { API_ENDPOINT } from '@/configs/api';
import axiosInstance from '@/utils/axios';

export type TFlashSaleStatus =
  | 'DRAFT'
  | 'SCHEDULED'
  | 'LIVE'
  | 'ENDED'
  | 'CANCELLED';

export type TFlashSale = {
  id: number;
  name: string;
  description: string;
  image: string;
  status: TFlashSaleStatus;
  type: 'SELLER' | 'PLATFORM';
  startAt: string;
  endAt: string;
  createdAt: string;
  updatedAt: string;
};

export type TFlashSaleInput = {
  name: string;
  description: string;
  image: string;
  type?: 'SELLER' | 'PLATFORM';
  startAt: string;
  endAt: string;
  isDraft?: boolean;
};

export const getAdminFlashSales = async (params?: {
  page?: number;
  limit?: number;
  status?: string;
  type?: string;
}) => {
  const res = await axiosInstance.get(`${API_ENDPOINT.FLASH_SALE.ADMIN}`, {
    params,
  });
  return res.data;
};

export const createAdminFlashSale = async (data: TFlashSaleInput) => {
  const res = await axiosInstance.post(
    `${API_ENDPOINT.FLASH_SALE.ADMIN}`,
    data,
  );
  return res.data;
};

export const updateAdminFlashSale = async (
  id: number,
  data: Partial<TFlashSaleInput>,
) => {
  const res = await axiosInstance.put(
    `${API_ENDPOINT.FLASH_SALE.ADMIN}/${id}`,
    data,
  );
  return res.data;
};

export const updateAdminFlashSaleStatus = async (
  id: number,
  status: 'DRAFT' | 'SCHEDULED' | 'CANCELLED',
) => {
  const res = await axiosInstance.patch(
    `${API_ENDPOINT.FLASH_SALE.ADMIN}/${id}/status`,
    { status },
  );
  return res.data;
};

export const deleteAdminFlashSale = async (id: number) => {
  const res = await axiosInstance.delete(
    `${API_ENDPOINT.FLASH_SALE.ADMIN}/${id}`,
  );
  return res.data;
};
