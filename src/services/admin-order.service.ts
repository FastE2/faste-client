import { API_ENDPOINT } from '@/configs/api';
import axiosInstance from '@/utils/axios';

export type TAdminOrderStatus =
  | 'PENDING_PAYMENT'
  | 'PENDING_PICKUP'
  | 'PENDING_DELIVERY'
  | 'DELIVERED'
  | 'RETURNED'
  | 'CANCELLED';

export type TAdminOrderParams = {
  page?: number;
  limit?: number;
  status?: string;
};

export const getAdminOrders = async (params?: TAdminOrderParams) => {
  const res = await axiosInstance.get(
    `${API_ENDPOINT.MANAGE_ORDER.ORDER.INDEX}/admin`,
    { params },
  );
  return res.data;
};

export const updateAdminOrderStatus = async (
  id: number,
  status: TAdminOrderStatus,
) => {
  const res = await axiosInstance.patch(
    `${API_ENDPOINT.MANAGE_ORDER.ORDER.INDEX}/status/${id}`,
    { status },
  );
  return res.data;
};

export const deleteAdminOrder = async (id: number) => {
  const res = await axiosInstance.delete(
    `${API_ENDPOINT.MANAGE_ORDER.ORDER.INDEX}/${id}`,
  );
  return res.data;
};
