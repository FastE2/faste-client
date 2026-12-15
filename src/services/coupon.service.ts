import { API_ENDPOINT } from '@/configs/api';
import axiosInstance from '@/utils/axios';
import type { TCoupon } from './admin-coupon.service';

export type { TCoupon };

export interface CouponListResponse {
  data: TCoupon[];
  totalItem: number;
  page: number;
  totalPage: number;
}

export type CouponStatus = 'active' | 'upcoming' | 'expired' | 'inactive';

export const getCoupons = async (params?: {
  page?: number;
  limit?: number;
}): Promise<CouponListResponse> => {
  const res = await axiosInstance.get(API_ENDPOINT.COUPON.INDEX, { params });
  const payload = res.data;
  const list: TCoupon[] = Array.isArray(payload?.data)
    ? payload.data
    : Array.isArray(payload)
      ? payload
      : [];

  return {
    data: list,
    totalItem: Number(payload?.totalItem ?? list.length),
    page: Number(payload?.page ?? params?.page ?? 1),
    totalPage: Number(payload?.totalPage ?? 1),
  };
};

export function getCouponStatus(
  coupon: TCoupon,
  now = new Date(),
): CouponStatus {
  if (!coupon.isActive || coupon.totalQuantity <= 0) return 'inactive';
  const start = new Date(coupon.startAt);
  const end = new Date(coupon.endAt);
  if (!Number.isNaN(start.getTime()) && now < start) return 'upcoming';
  if (!Number.isNaN(end.getTime()) && now > end) return 'expired';
  return 'active';
}

export function calculateCouponDiscount(
  coupon: TCoupon,
  subtotal: number,
  now = new Date(),
): { valid: boolean; discountAmount: number; reason?: string } {
  const status = getCouponStatus(coupon, now);
  if (status === 'inactive') {
    return {
      valid: false,
      discountAmount: 0,
      reason: 'Mã giảm giá hiện không khả dụng.',
    };
  }
  if (status === 'upcoming') {
    return {
      valid: false,
      discountAmount: 0,
      reason: 'Mã giảm giá chưa đến thời gian áp dụng.',
    };
  }
  if (status === 'expired') {
    return {
      valid: false,
      discountAmount: 0,
      reason: 'Mã giảm giá đã hết hạn.',
    };
  }
  if (subtotal <= 0) {
    return {
      valid: false,
      discountAmount: 0,
      reason: 'Vui lòng chọn sản phẩm trước khi áp mã.',
    };
  }
  if (subtotal < coupon.minOrderValue) {
    return {
      valid: false,
      discountAmount: 0,
      reason: `Đơn tối thiểu ${coupon.minOrderValue.toLocaleString('vi-VN')}đ để dùng mã này.`,
    };
  }

  const valueType = coupon.discount?.valueType ?? 'FIXED';
  const value = Number(coupon.discount?.value ?? 0);
  const rawDiscount =
    valueType === 'PERCENTAGE' ? Math.round((subtotal * value) / 100) : value;

  return {
    valid: true,
    discountAmount: Math.min(subtotal, Math.max(0, rawDiscount)),
  };
}
