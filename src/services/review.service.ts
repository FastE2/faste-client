import { API_ENDPOINT } from '@/configs/api';
import { ApiResponse } from '@/types/api-response';
import {
  CreateReviewBodyType,
  ReviewQueryType,
  ReviewType,
  UpdateReviewBodyType,
} from '@/types/review';
import axiosInstance from '@/utils/axios';

export const getAllReviews = async (
  params: ReviewQueryType,
  signal?: AbortSignal,
): Promise<ApiResponse<any[]>> => {
  try {
    const res = await axiosInstance.get(
      `${API_ENDPOINT.MANAGE_ORDER.REVIEW.INDEX}`,
      { params, signal },
    );

    return {
      status: 'success',
      message: 'Fetch reviews success.',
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
      message: 'Unable to fetch reviews. Please try again later.',
      data: null,
      error: errorMessage,
      errorCode: errorCode,
    };
  }
};

export const CreateReview = async (
  data: CreateReviewBodyType,
): Promise<ApiResponse> => {
  try {
    const res = await axiosInstance.post(
      `${API_ENDPOINT.MANAGE_ORDER.REVIEW.INDEX}`,
      data,
    );

    return {
      status: 'success',
      message: 'success',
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
      message: 'Unable to create review. Please try again later.',
      data: null,
      error: errorMessage,
      errorCode: errorCode,
    };
  }
};

export const deleteWidget = async (id: number): Promise<ApiResponse> => {
  try {
    const res = await axiosInstance.delete(
      `${API_ENDPOINT.MANAGE_ORDER.REVIEW.INDEX}/${id}`,
    );

    return {
      status: 'success',
      message: 'Delete review success',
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
      message: 'Unable to review. Please try again later.',
      data: null,
      error: errorMessage,
      errorCode: errorCode,
    };
  }
};

export const updateReview = async (
  id: number,
  payload: UpdateReviewBodyType,
): Promise<ApiResponse> => {
  try {
    const res = await axiosInstance.patch(
      `${API_ENDPOINT.MANAGE_ORDER.REVIEW.INDEX}/${id}`,
      payload,
    );

    return {
      status: 'success',
      message: 'Update success',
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
      message: 'Unable to update review. Please try again later.',
      data: null,
      error: errorMessage,
      errorCode: errorCode,
    };
  }
};

export const getReviewById = async (id: number): Promise<ApiResponse> => {
  try {
    const res = await axiosInstance.get(
      `${API_ENDPOINT.MANAGE_ORDER.REVIEW.INDEX}/${id}`,
    );
    return {
      status: 'success',
      message: 'Fetch review detail success.',
      data: res.data?.data ?? res.data,
      error: null,
      errorCode: null,
    };
  } catch (error: any) {
    return {
      status: 'error',
      message:
        error?.response?.data?.message || 'Unable to fetch review detail.',
      data: null,
      error: error?.response?.data?.message || 'Unknown error',
      errorCode: error?.response?.status || 500,
    };
  }
};

export const createReviewReply = async (
  reviewId: number,
  comment: string,
): Promise<ApiResponse> => {
  try {
    const res = await axiosInstance.post(
      `${API_ENDPOINT.MANAGE_ORDER.REVIEW.INDEX}/reply/${reviewId}`,
      { comment },
    );
    return {
      status: 'success',
      message: 'Reply review success.',
      data: res.data?.data ?? res.data,
      error: null,
      errorCode: null,
    };
  } catch (error: any) {
    return {
      status: 'error',
      message: error?.response?.data?.message || 'Unable to reply review.',
      data: null,
      error: error?.response?.data?.message || 'Unknown error',
      errorCode: error?.response?.status || 500,
    };
  }
};

export const updateReviewReply = async (
  replyId: number,
  comment: string,
): Promise<ApiResponse> => {
  try {
    const res = await axiosInstance.put(
      `${API_ENDPOINT.MANAGE_ORDER.REVIEW.INDEX}/reply/${replyId}`,
      { comment },
    );
    return {
      status: 'success',
      message: 'Update review reply success.',
      data: res.data?.data ?? res.data,
      error: null,
      errorCode: null,
    };
  } catch (error: any) {
    return {
      status: 'error',
      message:
        error?.response?.data?.message || 'Unable to update review reply.',
      data: null,
      error: error?.response?.data?.message || 'Unknown error',
      errorCode: error?.response?.status || 500,
    };
  }
};

export const deleteReviewReply = async (
  replyId: number,
): Promise<ApiResponse> => {
  try {
    const res = await axiosInstance.delete(
      `${API_ENDPOINT.MANAGE_ORDER.REVIEW.INDEX}/reply/${replyId}`,
    );
    return {
      status: 'success',
      message: 'Delete review reply success.',
      data: res.data?.data ?? res.data,
      error: null,
      errorCode: null,
    };
  } catch (error: any) {
    return {
      status: 'error',
      message:
        error?.response?.data?.message || 'Unable to delete review reply.',
      data: null,
      error: error?.response?.data?.message || 'Unknown error',
      errorCode: error?.response?.status || 500,
    };
  }
};
