import { API_ENDPOINT } from '@/configs/api';
import axiosInstance from '@/utils/axios';

export type TDeliveryType = {
  id: number;
  name: string;
  code: string;
  description: string;
  estimatedTime?: string | null;
  countryCode: string;
  basePrice: number;
  pricePerKg: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type TDeliveryTypeInput = {
  name: string;
  code: string;
  description: string;
  estimatedTime?: string | null;
  countryCode: string;
  basePrice: number;
  pricePerKg: number;
  isActive: boolean;
};

export const getAdminDeliveryTypes = async (params?: {
  page?: number;
  limit?: number;
}) => {
  const res = await axiosInstance.get(
    `${API_ENDPOINT.SETTING.DELIVERY_TYPE.INDEX}`,
    { params },
  );
  return res.data;
};

export const createDeliveryType = async (data: TDeliveryTypeInput) => {
  const res = await axiosInstance.post(
    `${API_ENDPOINT.SETTING.DELIVERY_TYPE.INDEX}`,
    data,
  );
  return res.data;
};

export const updateDeliveryType = async (
  id: number,
  data: TDeliveryTypeInput,
) => {
  const res = await axiosInstance.patch(
    `${API_ENDPOINT.SETTING.DELIVERY_TYPE.INDEX}/${id}`,
    data,
  );
  return res.data;
};

export const deleteDeliveryType = async (id: number) => {
  const res = await axiosInstance.delete(
    `${API_ENDPOINT.SETTING.DELIVERY_TYPE.INDEX}/${id}`,
  );
  return res.data;
};
