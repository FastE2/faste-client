import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useGetSellerProducts } from '@/hooks/api/queries/useGetSellerProducts';
import { IGetProductsManageQueryParams } from '@/services/product.service';
import { useCallback, useMemo } from 'react';

export const useProductListController = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const queryParams = useMemo<IGetProductsManageQueryParams>(() => {
    const page = Number(searchParams.get('page')) || 1;
    const limit = Number(searchParams.get('limit')) || 10;
    const status = searchParams.get('status') || undefined;
    const name = searchParams.get('name') || undefined;
    const sku = searchParams.get('sku') || undefined;
    const code = searchParams.get('code') || undefined;
    const minPrice = searchParams.get('minPrice')
      ? Number(searchParams.get('minPrice'))
      : undefined;
    const maxPrice = searchParams.get('maxPrice')
      ? Number(searchParams.get('maxPrice'))
      : undefined;
    const sortBy =
      (searchParams.get('sortBy') as 'createdAt' | 'price' | 'sale') ||
      undefined;
    const orderBy =
      (searchParams.get('orderBy') as 'asc' | 'desc') || undefined;

    return {
      page,
      limit,
      ...(status && status !== 'all' ? { status } : {}),
      ...(name ? { name } : {}),
      ...(sku ? { sku } : {}),
      ...(code ? { code } : {}),
      ...(minPrice !== undefined ? { minPrice } : {}),
      ...(maxPrice !== undefined ? { maxPrice } : {}),
      ...(sortBy ? { sortBy } : {}),
      ...(orderBy ? { orderBy } : {}),
    };
  }, [searchParams]);

  const {
    data: response,
    isLoading,
    isError,
    refetch,
  } = useGetSellerProducts(queryParams);
  const productsData = response?.data;

  const updateQueryParams = useCallback(
    (newParams: Record<string, string | number | undefined>) => {
      const params = new URLSearchParams(searchParams.toString());
      Object.entries(newParams).forEach(([key, value]) => {
        if (value === undefined || value === '') {
          params.delete(key);
        } else {
          params.set(key, String(value));
        }
      });

      if (!newParams.page) {
        params.set('page', '1');
      }
      router.push(`${pathname}?${params.toString()}`);
    },
    [pathname, router, searchParams],
  );

  const handleTabChange = (value: string) => {
    updateQueryParams({ status: value, page: 1 });
  };

  const handleSearch = (searchType: string, searchValue: string) => {
    updateQueryParams({
      name: searchType === 'name' ? searchValue : undefined,
      sku: searchType === 'sku' ? searchValue : undefined,
      code: searchType === 'code' ? searchValue : undefined,
      page: 1,
    });
  };

  return {
    queryParams,
    updateQueryParams,
    productsData,
    isLoading,
    isError,
    refetch,
    handleTabChange,
    handleSearch,
  };
};
