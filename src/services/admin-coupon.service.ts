import { API_ENDPOINT } from '@/configs/api';
import axiosInstance from '@/utils/axios';

export type TCoupon = {
  id: number;
  code: string;
  totalQuantity: number;
  perUserLimit: number;
  minOrderValue: number;
  isActive: boolean;
  startAt: string;
  endAt: string;
  discount?: {
    id: number;
    valueType: 'PERCENTAGE' | 'FIXED';
    value: number;
  };
};

export type TCouponInput = {
  code: string;
  totalQuantity: number;
  perUserLimit: number;
  minOrderValue: number;
  isActive: boolean;
  valueType: 'PERCENTAGE' | 'FIXED';
  value: number;
  startAt: string;
  endAt: string;
};

export const getAdminCoupons = async (params?: {
  page?: number;
  limit?: number;
}) => {
  const res = await axiosInstance.get(`${API_ENDPOINT.COUPON.INDEX}`, {
    params,
  });
  return res.data;
};

export const createAdminCoupon = async (data: TCouponInput) => {
  const res = await axiosInstance.post(`${API_ENDPOINT.COUPON.INDEX}`, data);
  return res.data;
};

export const updateAdminCoupon = async (
  id: number,
  data: Partial<TCouponInput>,
) => {
  const res = await axiosInstance.patch(
    `${API_ENDPOINT.COUPON.INDEX}/${id}`,
    data,
  );
  return res.data;
};

export const deleteAdminCoupon = async (id: number) => {
  const res = await axiosInstance.delete(`${API_ENDPOINT.COUPON.INDEX}/${id}`);
  return res.data;
};
