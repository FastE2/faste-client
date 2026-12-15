import { API_ENDPOINT } from '@/configs/api';
import { ApiResponse } from '@/types/api-response';
import axiosInstance from '@/utils/axios';

export type TTemplatePayload = {
  name: string;
  categoriesView: number[];
  WidgetIds: number[];
  isActive: boolean;
  theme: string | null;
};

export const getAllTemplates = async (params?: {
  page?: number;
  limit?: number;
}): Promise<ApiResponse> => {
  try {
    const res = await axiosInstance.get(
      `${API_ENDPOINT.SELLER_STORE.TEMPLATE}`,
      { params },
    );
    return {
      status: 'success',
      message: 'Fetch templates success.',
      data: res.data?.data ?? res.data,
      error: null,
      errorCode: null,
    };
  } catch (error: any) {
    return {
      status: 'error',
      message: error?.response?.data?.message || 'Unable to fetch templates.',
      data: null,
      error: error?.response?.data?.message || 'Unknown error',
      errorCode: error?.response?.status || 500,
    };
  }
};

export const getTemplateById = async (id: number): Promise<ApiResponse> => {
  try {
    const res = await axiosInstance.get(
      `${API_ENDPOINT.SELLER_STORE.TEMPLATE}/${id}`,
    );
    return {
      status: 'success',
      message: 'Fetch template detail success.',
      data: res.data?.data ?? res.data,
      error: null,
      errorCode: null,
    };
  } catch (error: any) {
    return {
      status: 'error',
      message:
        error?.response?.data?.message || 'Unable to fetch template detail.',
      data: null,
      error: error?.response?.data?.message || 'Unknown error',
      errorCode: error?.response?.status || 500,
    };
  }
};

export const createTemplate = async (
  data: TTemplatePayload,
): Promise<ApiResponse> => {
  try {
    const res = await axiosInstance.post(
      `${API_ENDPOINT.SELLER_STORE.TEMPLATE}`,
      data,
    );
    return {
      status: 'success',
      message: 'Create template success.',
      data: res.data?.data ?? res.data,
      error: null,
      errorCode: null,
    };
  } catch (error: any) {
    return {
      status: 'error',
      message: error?.response?.data?.message || 'Unable to create template.',
      data: null,
      error: error?.response?.data?.message || 'Unknown error',
      errorCode: error?.response?.status || 500,
    };
  }
};

export const updateTemplate = async (
  id: number,
  data: TTemplatePayload,
): Promise<ApiResponse> => {
  try {
    const res = await axiosInstance.patch(
      `${API_ENDPOINT.SELLER_STORE.TEMPLATE}/${id}`,
      data,
    );
    return {
      status: 'success',
      message: 'Update template success.',
      data: res.data?.data ?? res.data,
      error: null,
      errorCode: null,
    };
  } catch (error: any) {
    return {
      status: 'error',
      message: error?.response?.data?.message || 'Unable to update template.',
      data: null,
      error: error?.response?.data?.message || 'Unknown error',
      errorCode: error?.response?.status || 500,
    };
  }
};

export const deleteTemplate = async (id: number): Promise<ApiResponse> => {
  try {
    const res = await axiosInstance.delete(
      `${API_ENDPOINT.SELLER_STORE.TEMPLATE}/${id}`,
    );
    return {
      status: 'success',
      message: 'Delete template success.',
      data: res.data?.data ?? res.data,
      error: null,
      errorCode: null,
    };
  } catch (error: any) {
    return {
      status: 'error',
      message: error?.response?.data?.message || 'Unable to delete template.',
      data: null,
      error: error?.response?.data?.message || 'Unknown error',
      errorCode: error?.response?.status || 500,
    };
  }
};

export const getAllTemplatesBySeller = async (): Promise<ApiResponse> => {
  try {
    const res = await axiosInstance.get(
      `${API_ENDPOINT.SELLER_STORE.TEMPLATE}/seller`,
    );

    return {
      status: 'success',
      message: 'Fetch template by shop success.',
      data: res.data.data,
      error: null,
      errorCode: null,
    };
  } catch (error: any) {
    // console.log('error', error);
    const errorMessage =
      error?.response?.data?.message || 'Unknown error occurred';
    const errorCode = error?.response?.status || 500;

    return {
      status: 'error',
      message: 'Unable to fetch template by shop. Please try again later.',
      data: null,
      error: errorMessage,
      errorCode: errorCode,
    };
  }
};
