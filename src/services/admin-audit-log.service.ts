import { API_ENDPOINT } from '@/configs/api';
import axiosInstance from '@/utils/axios';

export const getAdminAuditLogs = async (params?: {
  page?: number;
  limit?: number;
  entity?: string;
}) => {
  const res = await axiosInstance.get(`${API_ENDPOINT.AUDIT_LOG.INDEX}`, {
    params,
  });
  return res.data;
};
