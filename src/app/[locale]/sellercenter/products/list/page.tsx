'use client';

import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { TableData } from './TableData';
import { PaginationWithLinks } from '@/components/pagination-table';
import { TableSkeleton } from './TableSkeleton';
import { useProductListController } from './useProductListController';
import { useState, Suspense } from 'react';
import { Button } from '@/components/ui/button';
import { Icon } from '@iconify/react';
import {
  deleteProductBySeller,
  updateProductStatusBySeller,
} from '@/services/product.service';
import { toastify } from '@/components/ToastNotification';

const tabs = [
  { name: 'Tất cả', value: 'all' },
  { name: 'Đang bán', value: 'SELLING' },
  { name: 'Bản nháp', value: 'DRAFT' },
  { name: 'Hết hàng', value: 'SOLD_OUT' },
  { name: 'Chờ duyệt', value: 'PENDING' },
  { name: 'Vi phạm', value: 'VIOLATION' },
  { name: 'Đã xóa', value: 'DELETED' },
  { name: 'Bị cấm', value: 'BANNED' },
];

function ProductListContent() {
  const { queryParams, updateQueryParams, productsData, isLoading, refetch, handleTabChange, handleSearch } = useProductListController();
  
  const [searchType, setSearchType] = useState(
    queryParams.sku ? 'sku' : queryParams.code ? 'code' : 'name'
  );
  const [searchValue, setSearchValue] = useState(
    queryParams.sku || queryParams.code || queryParams.name || ''
  );
  const [minPrice, setMinPrice] = useState(queryParams.minPrice?.toString() || '');
  const [maxPrice, setMaxPrice] = useState(queryParams.maxPrice?.toString() || '');
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const onSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSearch(searchType, searchValue);
  };

  const handleApplyFilter = () => {
    updateQueryParams({ 
      minPrice: minPrice ? Number(minPrice) : undefined, 
      maxPrice: maxPrice ? Number(maxPrice) : undefined,
      page: 1 
    });
    setIsFilterOpen(false);
  };

  const handleResetFilter = () => {
    setMinPrice('');
    setMaxPrice('');
    updateQueryParams({ 
      minPrice: undefined, 
      maxPrice: undefined,
      page: 1 
    });
    setIsFilterOpen(false);
  };

  const currentTab = queryParams.status || 'all';
  const sortValue = queryParams.sortBy && queryParams.orderBy 
    ? `${queryParams.sortBy}_${queryParams.orderBy}` 
    : 'createdAt_desc';

  const handleSortChange = (val: string) => {
    const [sortBy, orderBy] = val.split('_');
    updateQueryParams({ sortBy, orderBy, page: 1 });
  };

  return (
    <Tabs value={currentTab} onValueChange={handleTabChange} className="w-full h-full">
      <TabsList className="w-full flex-wrap h-auto justify-start gap-2 bg-white py-2 px-2 rounded-xl">
        {tabs.map((tab) => (
          <TabsTrigger
            key={tab.value}
            value={tab.value}
            className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
          >
            {tab.name}
          </TabsTrigger>
        ))}
      </TabsList>

      <div className="bg-white px-2 py-4 rounded-xl flex items-center justify-between gap-x-2 mt-4">
        <form onSubmit={onSearchSubmit} className="flex items-center gap-x-2 w-[60%]">
          <Select value={searchType} onValueChange={setSearchType}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Chọn loại tìm kiếm" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="name">Tên sản phẩm</SelectItem>
                <SelectItem value="code">Mã sản phẩm</SelectItem>
                <SelectItem value="sku">Mã SKU</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
          <Input 
            placeholder="Vui lòng nhập..." 
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            className="max-w-[300px]"
          />
          <Button type="submit" variant="default" className="flex items-center gap-2">
            <Icon icon="lucide:search" className="w-4 h-4" />
            Tìm kiếm
          </Button>
        </form>
        <div className="flex items-center gap-2">
          <Popover open={isFilterOpen} onOpenChange={setIsFilterOpen}>
            <PopoverTrigger asChild>
              <Button variant="outline" className="flex items-center gap-2">
                <Icon icon="lucide:filter" className="w-4 h-4" />
                Bộ lọc
                {(queryParams.minPrice || queryParams.maxPrice) && (
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80" align="end">
              <div className="grid gap-4">
                <div className="space-y-2">
                  <h4 className="font-medium leading-none">Khoảng giá</h4>
                  <p className="text-sm text-muted-foreground">
                    Lọc sản phẩm theo khoảng giá.
                  </p>
                </div>
                <div className="grid gap-2">
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      placeholder="Từ"
                      value={minPrice}
                      onChange={(e) => setMinPrice(e.target.value)}
                    />
                    <span>-</span>
                    <Input
                      type="number"
                      placeholder="Đến"
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(e.target.value)}
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="ghost" size="sm" onClick={handleResetFilter}>
                    Xóa
                  </Button>
                  <Button size="sm" onClick={handleApplyFilter}>
                    Áp dụng
                  </Button>
                </div>
              </div>
            </PopoverContent>
          </Popover>

          <Select value={sortValue} onValueChange={handleSortChange}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Sắp xếp theo" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="createdAt_desc">Mới nhất</SelectItem>
                <SelectItem value="createdAt_asc">Cũ nhất</SelectItem>
                <SelectItem value="price_asc">Giá tăng dần</SelectItem>
                <SelectItem value="price_desc">Giá giảm dần</SelectItem>
                <SelectItem value="sale_desc">Bán chạy nhất</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="bg-white rounded-xl my-4">
        <div className="p-3 border rounded-md">
          {isLoading ? (
            <TableSkeleton rowCount={10} />
          ) : (
            <TableData
              data={productsData?.data || []}
              limit={productsData?.limit || 10}
              page={productsData?.page || 1}
              totalItem={productsData?.totalItem || 0}
              totalPage={productsData?.totalPage || 0}
              onDelete={async (id) => {
                try {
                  await deleteProductBySeller(id);
                  toastify.success('Thành công', 'Đã xóa sản phẩm');
                  refetch();
                } catch (error) {
                  console.error(error);
                  toastify.error('Lỗi', 'Không thể xóa sản phẩm');
                }
              }}
              onUpdateStatus={async (id, status) => {
                try {
                  await updateProductStatusBySeller(id, status);
                  toastify.success(
                    'Thành công',
                    status === 'PUBLISHED'
                      ? 'Đã xuất bản sản phẩm'
                      : 'Đã chuyển sản phẩm về nháp',
                  );
                  refetch();
                } catch (error) {
                  console.error(error);
                  toastify.error('Lỗi', 'Không thể cập nhật trạng thái sản phẩm');
                }
              }}
            />
          )}
        </div>
      </div>
      
      {productsData && productsData.totalItem > 0 && (
        <PaginationWithLinks 
          page={productsData.page} 
          pageSize={productsData.limit} 
          totalCount={productsData.totalItem} 
        />
      )}
    </Tabs>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<TableSkeleton rowCount={10} />}>
      <ProductListContent />
    </Suspense>
  );
}
