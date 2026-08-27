import type React from 'react';
import { Metadata } from 'next';
import OrderDetailPage from '@/views/pages/user/order/[id]';

export const metadata: Metadata = {
  title: 'Chi tiết đơn hàng | FastE'
}

export default function Page({ params }: { params: { id: string } }) {
  return <OrderDetailPage id={Number(params.id)} />;
}
