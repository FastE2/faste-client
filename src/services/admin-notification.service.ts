import { API_ENDPOINT } from '@/configs/api';
import axiosInstance from '@/utils/axios';

export type TNotificationSendInput = {
  userId?: number;
  type: 'SYSTEM' | 'MARKETING' | 'ORDER_UPDATE';
  title: string;
  content: string;
  link?: string;
};

export const getAdminNotifications = async (params?: {
  page?: number;
  limit?: number;
  all?: boolean;
}) => {
  const res = await axiosInstance.get(`${API_ENDPOINT.NOTIFICATION.INDEX}`, {
    params: { ...params, all: true },
  });
  return res.data;
};

export const sendAdminNotification = async (data: TNotificationSendInput) => {
  const res = await axiosInstance.post(
    `${API_ENDPOINT.NOTIFICATION.SEND}`,
    data,
  );
  return res.data;
};
