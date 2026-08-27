import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/constants/query-keys';
import {
  getAllProductPublicBySeller,
  IGetProductsManageQueryParams,
} from '@/services/product.service';

export const useGetSellerProducts = (params: IGetProductsManageQueryParams) => {
  return useQuery({
    queryKey: [QUERY_KEYS.PRODUCTS, 'seller', params],
    queryFn: () => getAllProductPublicBySeller(params),
  });
};
