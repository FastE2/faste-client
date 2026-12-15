'use client';

import { useState, useMemo, useEffect, useCallback } from 'react';
import dayjs from 'dayjs';
import Image from 'next/image';
import { Icon } from '@iconify/react';
import {
  MoreHorizontal,
  Ban,
  CheckCircle,
  Eye,
  Store,
  Tag,
  RefreshCw,
  SlidersHorizontal,
  RotateCcw,
  Award,
  Calendar,
  Package,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Images,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { toastify } from '@/components/ToastNotification';
import {
  getAdminProducts,
  updateProductStatus,
} from '@/services/admin-product.service';
import { TAdminProduct } from '@/types/admin/product';
import { formatCurrency } from '@/helpers/currency';

const TAB_OPTIONS = [
  { value: 'ALL', label: 'Tất cả' },
  { value: 'PUBLISHED', label: 'Đang bán' },
  { value: 'PENDING', label: 'Chờ duyệt' },
  { value: 'DRAFT', label: 'Nháp' },
  { value: 'BANNED', label: 'Đã khóa' },
] as const;

type StockFilter = 'ALL' | 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK';
type SortOption =
  | 'NEWEST'
  | 'OLDEST'
  | 'PRICE_ASC'
  | 'PRICE_DESC'
  | 'SALES_DESC'
  | 'STOCK_DESC'
  | 'STOCK_ASC';

const LOW_STOCK_THRESHOLD = 10;

export default function AdminProductListPage() {
  const [selectedTab, setSelectedTab] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedBrand, setSelectedBrand] = useState<string>('ALL');
  const [selectedShop, setSelectedShop] = useState<string>('ALL');
  const [stockFilter, setStockFilter] = useState<StockFilter>('ALL');
  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [sortBy, setSortBy] = useState<SortOption>('NEWEST');

  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [productsData, setProductsData] = useState<TAdminProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [detailProduct, setDetailProduct] = useState<TAdminProduct | null>(
    null,
  );
  const [activeImageIdx, setActiveImageIdx] = useState<number>(0);

  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await getAdminProducts();
      if (res?.status === 'error') {
        toastify.error(
          'Lỗi',
          res.message || 'Không thể lấy dữ liệu sản phẩm',
        );
      } else {
        const payload = res?.data ?? res;
        const list = Array.isArray(payload?.data)
          ? payload.data
          : Array.isArray(payload)
            ? payload
            : [];
        setProductsData(list);
      }
    } catch (error) {
      console.error(error);
      toastify.error('Lỗi', 'Có lỗi xảy ra khi tải danh sách sản phẩm');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Build dynamic filter options from loaded products
  const { categoryOptions, brandOptions, shopOptions, statusCounts, outOfStockCount } =
    useMemo(() => {
      const catMap = new Map<string, string>();
      const brandMap = new Map<string, string>();
      const shopMap = new Map<string, string>();
      const counts: Record<string, number> = {
        ALL: productsData.length,
        PUBLISHED: 0,
        PENDING: 0,
        DRAFT: 0,
        BANNED: 0,
      };
      let outOfStock = 0;

      for (const p of productsData) {
        if (p.status in counts) counts[p.status] += 1;
        if ((p.stock ?? 0) <= 0) outOfStock += 1;

        p.categories?.forEach((c) => {
          if (c?.id != null && c?.name) catMap.set(String(c.id), c.name);
        });
        if (p.brand?.id != null && p.brand?.name) {
          brandMap.set(String(p.brand.id), p.brand.name);
        }
        if (p.shop?.id != null && p.shop?.name) {
          shopMap.set(String(p.shop.id), p.shop.name);
        }
      }

      return {
        categoryOptions: Array.from(catMap.entries()).sort((a, b) =>
          a[1].localeCompare(b[1]),
        ),
        brandOptions: Array.from(brandMap.entries()).sort((a, b) =>
          a[1].localeCompare(b[1]),
        ),
        shopOptions: Array.from(shopMap.entries()).sort((a, b) =>
          a[1].localeCompare(b[1]),
        ),
        statusCounts: counts,
        outOfStockCount: outOfStock,
      };
    }, [productsData]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedCategory !== 'ALL' ||
    selectedBrand !== 'ALL' ||
    selectedShop !== 'ALL' ||
    stockFilter !== 'ALL' ||
    minPrice.trim() !== '' ||
    maxPrice.trim() !== '' ||
    sortBy !== 'NEWEST';

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('ALL');
    setSelectedBrand('ALL');
    setSelectedShop('ALL');
    setStockFilter('ALL');
    setMinPrice('');
    setMaxPrice('');
    setSortBy('NEWEST');
    setCurrentPage(1);
  };

  const filteredProducts = useMemo(() => {
    const minP = minPrice.trim() !== '' ? Number(minPrice) : null;
    const maxP = maxPrice.trim() !== '' ? Number(maxPrice) : null;
    const query = searchQuery.trim().toLowerCase();

    const filtered = productsData.filter((p) => {
      if (selectedTab !== 'ALL' && p.status !== selectedTab) return false;

      if (query) {
        const matchName = p.name?.toLowerCase().includes(query);
        const matchShop = p.shop?.name?.toLowerCase().includes(query);
        const matchBrand = p.brand?.name?.toLowerCase().includes(query);
        const matchSlug = p.slugId?.toLowerCase().includes(query);
        const matchId = String(p.id).includes(query);
        const matchCategory = p.categories?.some((c) =>
          c.name?.toLowerCase().includes(query),
        );
        if (
          !matchName &&
          !matchShop &&
          !matchBrand &&
          !matchSlug &&
          !matchId &&
          !matchCategory
        ) {
          return false;
        }
      }

      if (
        selectedCategory !== 'ALL' &&
        !p.categories?.some((c) => String(c.id) === selectedCategory)
      ) {
        return false;
      }

      if (
        selectedBrand !== 'ALL' &&
        String(p.brand?.id ?? '') !== selectedBrand
      ) {
        return false;
      }

      if (selectedShop !== 'ALL' && String(p.shop?.id ?? '') !== selectedShop) {
        return false;
      }

      const stock = p.stock ?? 0;
      if (stockFilter === 'IN_STOCK' && stock <= 0) return false;
      if (
        stockFilter === 'LOW_STOCK' &&
        (stock <= 0 || stock > LOW_STOCK_THRESHOLD)
      ) {
        return false;
      }
      if (stockFilter === 'OUT_OF_STOCK' && stock > 0) return false;

      if (minP !== null && !Number.isNaN(minP) && p.basePrice < minP) {
        return false;
      }
      if (maxP !== null && !Number.isNaN(maxP) && p.basePrice > maxP) {
        return false;
      }

      return true;
    });

    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'NEWEST':
          return (
            new Date(b.createdAt || 0).getTime() -
            new Date(a.createdAt || 0).getTime()
          );
        case 'OLDEST':
          return (
            new Date(a.createdAt || 0).getTime() -
            new Date(b.createdAt || 0).getTime()
          );
        case 'PRICE_ASC':
          return (a.basePrice ?? 0) - (b.basePrice ?? 0);
        case 'PRICE_DESC':
          return (b.basePrice ?? 0) - (a.basePrice ?? 0);
        case 'SALES_DESC':
          return (b.totalSales ?? 0) - (a.totalSales ?? 0);
        case 'STOCK_DESC':
          return (b.stock ?? 0) - (a.stock ?? 0);
        case 'STOCK_ASC':
          return (a.stock ?? 0) - (b.stock ?? 0);
        default:
          return 0;
      }
    });

    return filtered;
  }, [
    productsData,
    selectedTab,
    searchQuery,
    selectedCategory,
    selectedBrand,
    selectedShop,
    stockFilter,
    minPrice,
    maxPrice,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedProducts = useMemo(() => {
    const startIndex = (safePage - 1) * pageSize;
    return filteredProducts.slice(startIndex, startIndex + pageSize);
  }, [filteredProducts, safePage, pageSize]);

  const handleTabChange = (value: string) => {
    setSelectedTab(value);
    setCurrentPage(1);
  };

  const handleUpdateStatus = async (
    product: TAdminProduct,
    nextStatus: 'PUBLISHED' | 'BANNED',
  ) => {
    setUpdatingId(product.id);
    try {
      await updateProductStatus(product.id, nextStatus);
      toastify.success(
        'Thành công',
        nextStatus === 'PUBLISHED'
          ? `Đã duyệt / mở bán "${product.name}"`
          : `Đã gỡ / khóa "${product.name}"`,
      );
      setProductsData((prev) =>
        prev.map((item) =>
          item.id === product.id ? { ...item, status: nextStatus } : item,
        ),
      );
      setDetailProduct((prev) =>
        prev && prev.id === product.id ? { ...prev, status: nextStatus } : prev,
      );
    } catch (error) {
      console.error(error);
      toastify.error('Lỗi', 'Không thể cập nhật trạng thái sản phẩm');
    } finally {
      setUpdatingId(null);
    }
  };

  const openDetail = (product: TAdminProduct) => {
    setDetailProduct(product);
    setActiveImageIdx(0);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PUBLISHED':
        return <Badge className="bg-emerald-600 hover:bg-emerald-600 text-white">Đang bán</Badge>;
      case 'PENDING':
        return <Badge className="bg-amber-500 hover:bg-amber-500 text-white">Chờ duyệt</Badge>;
      case 'DRAFT':
        return <Badge variant="secondary">Nháp</Badge>;
      case 'BANNED':
        return <Badge variant="destructive">Đã khóa</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getStockIndicator = (stock = 0) => {
    if (stock <= 0) {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600">
          <AlertTriangle className="h-3 w-3" /> Hết hàng (0)
        </span>
      );
    }
    if (stock <= LOW_STOCK_THRESHOLD) {
      return (
        <span className="text-xs font-semibold text-amber-600">
          Sắp hết ({stock})
        </span>
      );
    }
    return <span className="text-xs font-semibold text-foreground">{stock}</span>;
  };

  const startItem =
    filteredProducts.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endItem = Math.min(safePage * pageSize, filteredProducts.length);

  return (
    <div className="container mx-auto p-4 md:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Icon icon="ph:package" className="text-3xl text-primary" />
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
              Quản lý sản phẩm
            </h1>
            <p className="text-sm text-muted-foreground">
              Theo dõi toàn bộ sản phẩm, tồn kho, gian hàng và thao tác kiểm duyệt.
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          onClick={fetchProducts}
          disabled={isLoading}
        >
          <RefreshCw className={`mr-2 h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
          Tải lại
        </Button>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <Card className="shadow-none">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Tổng sản phẩm</p>
            {isLoading ? (
              <Skeleton className="mt-2 h-7 w-16" />
            ) : (
              <p className="mt-1 text-2xl font-bold">{statusCounts.ALL}</p>
            )}
          </CardContent>
        </Card>
        <Card className="shadow-none border-emerald-200/70 dark:border-emerald-900/50">
          <CardContent className="p-4">
            <p className="text-xs text-emerald-700 dark:text-emerald-400">Đang bán</p>
            {isLoading ? (
              <Skeleton className="mt-2 h-7 w-14" />
            ) : (
              <p className="mt-1 text-2xl font-bold text-emerald-700 dark:text-emerald-400">
                {statusCounts.PUBLISHED}
              </p>
            )}
          </CardContent>
        </Card>
        <Card className="shadow-none border-amber-200/70 dark:border-amber-900/50">
          <CardContent className="p-4">
            <p className="text-xs text-amber-700 dark:text-amber-400">
              Chờ duyệt / Nháp
            </p>
            {isLoading ? (
              <Skeleton className="mt-2 h-7 w-14" />
            ) : (
              <p className="mt-1 text-2xl font-bold text-amber-700 dark:text-amber-400">
                {statusCounts.PENDING + statusCounts.DRAFT}
              </p>
            )}
          </CardContent>
        </Card>
        <Card className="shadow-none border-rose-200/70 dark:border-rose-900/50">
          <CardContent className="p-4">
            <p className="text-xs text-rose-700 dark:text-rose-400">Đã khóa</p>
            {isLoading ? (
              <Skeleton className="mt-2 h-7 w-14" />
            ) : (
              <p className="mt-1 text-2xl font-bold text-rose-700 dark:text-rose-400">
                {statusCounts.BANNED}
              </p>
            )}
          </CardContent>
        </Card>
        <Card className="shadow-none col-span-2 lg:col-span-1">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Hết hàng (kho = 0)</p>
            {isLoading ? (
              <Skeleton className="mt-2 h-7 w-14" />
            ) : (
              <p className="mt-1 text-2xl font-bold text-rose-600">
                {outOfStockCount}
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Filter & Sort Panel */}
      <Card className="shadow-none">
        <CardContent className="p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <SlidersHorizontal className="h-4 w-4 text-primary" />
              <span>Bộ lọc &amp; Sắp xếp</span>
              <Badge variant="secondary" className="font-normal">
                {filteredProducts.length} / {productsData.length} sản phẩm
              </Badge>
            </div>
            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={resetFilters}
                className="h-8 text-xs"
              >
                <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
                Xóa bộ lọc
              </Button>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {/* Search */}
            <div className="relative sm:col-span-2">
              <Icon
                icon="ph:magnifying-glass"
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-lg"
              />
              <Input
                placeholder="Tìm tên sản phẩm, gian hàng, thương hiệu, danh mục, ID, slug..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                className="pl-9"
              />
            </div>

            {/* Category */}
            <Select
              value={selectedCategory}
              onValueChange={(v) => {
                setSelectedCategory(v);
                setCurrentPage(1);
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Tất cả danh mục" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Tất cả danh mục</SelectItem>
                {categoryOptions.map(([id, name]) => (
                  <SelectItem key={id} value={id}>
                    {name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Brand */}
            <Select
              value={selectedBrand}
              onValueChange={(v) => {
                setSelectedBrand(v);
                setCurrentPage(1);
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Tất cả thương hiệu" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Tất cả thương hiệu</SelectItem>
                {brandOptions.map(([id, name]) => (
                  <SelectItem key={id} value={id}>
                    {name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Shop */}
            <Select
              value={selectedShop}
              onValueChange={(v) => {
                setSelectedShop(v);
                setCurrentPage(1);
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Tất cả gian hàng" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Tất cả gian hàng</SelectItem>
                {shopOptions.map(([id, name]) => (
                  <SelectItem key={id} value={id}>
                    {name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Stock Filter */}
            <Select
              value={stockFilter}
              onValueChange={(v) => {
                setStockFilter(v as StockFilter);
                setCurrentPage(1);
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Tình trạng kho" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Tất cả tồn kho</SelectItem>
                <SelectItem value="IN_STOCK">Còn hàng (&gt; 0)</SelectItem>
                <SelectItem value="LOW_STOCK">
                  Sắp hết hàng (1 - {LOW_STOCK_THRESHOLD})
                </SelectItem>
                <SelectItem value="OUT_OF_STOCK">Hết hàng (0)</SelectItem>
              </SelectContent>
            </Select>

            {/* Price Range */}
            <div className="flex items-center gap-2">
              <Input
                type="number"
                min={0}
                placeholder="Giá từ"
                value={minPrice}
                onChange={(e) => {
                  setMinPrice(e.target.value);
                  setCurrentPage(1);
                }}
              />
              <span className="text-muted-foreground text-xs">—</span>
              <Input
                type="number"
                min={0}
                placeholder="Giá đến"
                value={maxPrice}
                onChange={(e) => {
                  setMaxPrice(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>

            {/* Sort */}
            <Select
              value={sortBy}
              onValueChange={(v) => {
                setSortBy(v as SortOption);
                setCurrentPage(1);
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Sắp xếp" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="NEWEST">Mới nhất</SelectItem>
                <SelectItem value="OLDEST">Cũ nhất</SelectItem>
                <SelectItem value="PRICE_ASC">Giá: Thấp → Cao</SelectItem>
                <SelectItem value="PRICE_DESC">Giá: Cao → Thấp</SelectItem>
                <SelectItem value="SALES_DESC">Bán chạy nhất</SelectItem>
                <SelectItem value="STOCK_DESC">Tồn kho: Nhiều → Ít</SelectItem>
                <SelectItem value="STOCK_ASC">Tồn kho: Ít → Nhiều</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Status Tabs + Table */}
      <Tabs
        value={selectedTab}
        onValueChange={handleTabChange}
        className="w-full"
      >
        <TabsList className="w-full flex-wrap h-auto justify-start gap-2 bg-card border p-1.5">
          {TAB_OPTIONS.map((tab) => (
            <TabsTrigger
              key={tab.value}
              value={tab.value}
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground gap-1.5"
            >
              <span>{tab.label}</span>
              <span className="text-[11px] opacity-80">
                ({statusCounts[tab.value] ?? 0})
              </span>
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={selectedTab} className="mt-4">
          {/* Desktop Table */}
          <div className="hidden lg:block rounded-lg border bg-card shadow-sm overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40">
                  <TableHead className="w-[75px]">ID</TableHead>
                  <TableHead className="min-w-[280px]">Sản phẩm</TableHead>
                  <TableHead>Thương hiệu</TableHead>
                  <TableHead>Gian hàng</TableHead>
                  <TableHead>Giá bán</TableHead>
                  <TableHead>Kho / Đã bán</TableHead>
                  <TableHead>Ngày tạo</TableHead>
                  <TableHead>Trạng thái</TableHead>
                  <TableHead className="text-right">Hành động</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: 6 }).map((_, idx) => (
                    <TableRow key={`product-skeleton-${idx}`}>
                      <TableCell>
                        <Skeleton className="h-4 w-10" />
                      </TableCell>
                      <TableCell>
                        <div className="flex items-start gap-3">
                          <Skeleton className="h-12 w-12 rounded-lg shrink-0" />
                          <div className="space-y-1.5 flex-1">
                            <Skeleton className="h-4 w-44" />
                            <Skeleton className="h-3.5 w-28" />
                            <Skeleton className="h-3 w-32" />
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-20" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-24" />
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <Skeleton className="h-4 w-20" />
                          <Skeleton className="h-3 w-16" />
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <Skeleton className="h-3.5 w-20" />
                          <Skeleton className="h-3.5 w-16" />
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <Skeleton className="h-3.5 w-20" />
                          <Skeleton className="h-3 w-12" />
                        </div>
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-5 w-20 rounded-full" />
                      </TableCell>
                      <TableCell className="text-right">
                        <Skeleton className="ml-auto h-8 w-8 rounded-md" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : paginatedProducts.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={9}
                      className="text-center py-12 text-muted-foreground"
                    >
                      Không tìm thấy sản phẩm nào khớp bộ lọc
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedProducts.map((p) => {
                    const hasDiscount =
                      p.virtualPrice != null && p.virtualPrice > p.basePrice;
                    const discountPercent = hasDiscount
                      ? Math.round(
                          ((p.virtualPrice! - p.basePrice) / p.virtualPrice!) *
                            100,
                        )
                      : 0;

                    return (
                      <TableRow
                        key={p.id}
                        className="hover:bg-muted/30 transition-colors"
                      >
                        <TableCell className="font-mono text-xs text-muted-foreground">
                          #{p.id}
                        </TableCell>

                        <TableCell>
                          <div className="flex items-start gap-3">
                            <button
                              type="button"
                              onClick={() => openDetail(p)}
                              className="relative w-12 h-12 rounded-lg border overflow-hidden shrink-0 bg-muted cursor-pointer"
                            >
                              <Image
                                src={p.images?.[0] || '/placeholder-product.png'}
                                fill
                                alt={p.name}
                                className="object-cover"
                              />
                              {(p.images?.length ?? 0) > 1 && (
                                <span className="absolute bottom-0.5 right-0.5 rounded bg-black/70 px-1 text-[9px] text-white">
                                  {p.images.length}
                                </span>
                              )}
                            </button>
                            <div className="flex flex-col min-w-0 space-y-1">
                              <button
                                type="button"
                                onClick={() => openDetail(p)}
                                className="text-left font-semibold text-sm hover:text-primary hover:underline truncate max-w-[260px] cursor-pointer"
                                title={p.name}
                              >
                                {p.name}
                              </button>
                              <div className="flex flex-wrap items-center gap-1">
                                {p.categories && p.categories.length > 0 ? (
                                  <>
                                    {p.categories.slice(0, 2).map((cat) => (
                                      <Badge
                                        key={cat.id}
                                        variant="outline"
                                        className="text-[10px] px-1.5 py-0 font-normal"
                                      >
                                        <Tag className="mr-1 h-2.5 w-2.5" />
                                        {cat.name}
                                      </Badge>
                                    ))}
                                    {p.categories.length > 2 && (
                                      <Badge
                                        variant="outline"
                                        className="text-[10px] px-1.5 py-0 font-normal"
                                      >
                                        +{p.categories.length - 2}
                                      </Badge>
                                    )}
                                  </>
                                ) : (
                                  <span className="text-[11px] text-muted-foreground">
                                    Chưa phân loại
                                  </span>
                                )}
                              </div>
                              {p.slugId && (
                                <span className="text-[10px] font-mono text-muted-foreground truncate max-w-[240px]">
                                  /{p.slugId}
                                </span>
                              )}
                            </div>
                          </div>
                        </TableCell>

                        <TableCell>
                          <div className="flex items-center gap-1.5 text-sm">
                            <Award className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                            <span className="truncate max-w-[130px]">
                              {p.brand?.name || '—'}
                            </span>
                          </div>
                        </TableCell>

                        <TableCell>
                          <div className="flex items-center gap-1.5 text-sm">
                            <Store className="h-3.5 w-3.5 text-primary shrink-0" />
                            <span className="font-medium truncate max-w-[140px]">
                              {p.shop?.name || '—'}
                            </span>
                          </div>
                        </TableCell>

                        <TableCell>
                          <div className="flex flex-col">
                            <span className="font-bold text-sm">
                              {formatCurrency(p.basePrice)}
                            </span>
                            {hasDiscount && (
                              <div className="flex items-center gap-1 text-[11px]">
                                <span className="line-through text-muted-foreground">
                                  {formatCurrency(p.virtualPrice!)}
                                </span>
                                <span className="text-rose-600 font-medium">
                                  -{discountPercent}%
                                </span>
                              </div>
                            )}
                          </div>
                        </TableCell>

                        <TableCell>
                          <div className="flex flex-col gap-0.5 text-xs">
                            <div className="flex items-center gap-1 text-muted-foreground">
                              <span>Kho:</span>
                              {getStockIndicator(p.stock ?? 0)}
                            </div>
                            <span className="text-muted-foreground">
                              Đã bán:{' '}
                              <b className="text-foreground">
                                {p.totalSales ?? 0}
                              </b>
                            </span>
                          </div>
                        </TableCell>

                        <TableCell>
                          <div className="flex flex-col text-xs text-muted-foreground whitespace-nowrap">
                            <span>
                              {p.createdAt
                                ? dayjs(p.createdAt).format('DD/MM/YYYY')
                                : '—'}
                            </span>
                            {p.createdAt && (
                              <span className="text-[11px] opacity-75">
                                {dayjs(p.createdAt).format('HH:mm')}
                              </span>
                            )}
                          </div>
                        </TableCell>

                        <TableCell>{getStatusBadge(p.status)}</TableCell>

                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                className="h-8 w-8 p-0"
                                disabled={updatingId === p.id}
                              >
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                className="cursor-pointer"
                                onClick={() => openDetail(p)}
                              >
                                <Eye className="mr-2 h-4 w-4" /> Xem chi tiết
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              {(p.status === 'PENDING' ||
                                p.status === 'DRAFT') && (
                                <DropdownMenuItem
                                  className="cursor-pointer text-emerald-600 focus:text-emerald-600"
                                  onClick={() =>
                                    handleUpdateStatus(p, 'PUBLISHED')
                                  }
                                >
                                  <CheckCircle className="mr-2 h-4 w-4" /> Duyệt
                                  sản phẩm
                                </DropdownMenuItem>
                              )}
                              {p.status !== 'BANNED' ? (
                                <DropdownMenuItem
                                  className="cursor-pointer text-rose-600 focus:text-rose-600"
                                  onClick={() => handleUpdateStatus(p, 'BANNED')}
                                >
                                  <Ban className="mr-2 h-4 w-4" /> Gỡ / Khóa sản
                                  phẩm
                                </DropdownMenuItem>
                              ) : (
                                <DropdownMenuItem
                                  className="cursor-pointer text-emerald-600 focus:text-emerald-600"
                                  onClick={() =>
                                    handleUpdateStatus(p, 'PUBLISHED')
                                  }
                                >
                                  <CheckCircle className="mr-2 h-4 w-4" /> Mở
                                  lại sản phẩm
                                </DropdownMenuItem>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>

          {/* Mobile Cards */}
          <div className="lg:hidden space-y-3">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, idx) => (
                <Card key={`product-mobile-skeleton-${idx}`} className="shadow-sm">
                  <div className="flex p-3 gap-3">
                    <Skeleton className="w-20 h-20 rounded-lg shrink-0" />
                    <div className="flex flex-col justify-between flex-1 gap-2">
                      <div className="flex justify-between items-start gap-2">
                        <div className="space-y-1.5 flex-1">
                          <Skeleton className="h-3 w-12" />
                          <Skeleton className="h-4 w-40" />
                        </div>
                        <Skeleton className="h-5 w-16 rounded-full" />
                      </div>
                      <Skeleton className="h-3.5 w-32" />
                      <div className="flex justify-between items-end">
                        <Skeleton className="h-4 w-24" />
                        <Skeleton className="h-3.5 w-28" />
                      </div>
                    </div>
                  </div>
                </Card>
              ))
            ) : paginatedProducts.length === 0 ? (
              <Card>
                <CardContent className="py-10 text-center text-sm text-muted-foreground">
                  Không tìm thấy sản phẩm nào khớp bộ lọc
                </CardContent>
              </Card>
            ) : (
              paginatedProducts.map((p) => (
                <Card key={p.id} className="shadow-sm overflow-hidden">
                  <div className="flex p-3 gap-3">
                    <div className="relative w-20 h-20 rounded-lg overflow-hidden border shrink-0 bg-muted">
                      <Image
                        src={p.images?.[0] || '/placeholder-product.png'}
                        fill
                        alt={p.name}
                        className="object-cover"
                      />
                    </div>
                    <div className="flex flex-col justify-between flex-1 min-w-0 gap-1">
                      <div className="flex justify-between items-start gap-2">
                        <div className="min-w-0">
                          <span className="text-[11px] font-mono text-muted-foreground">
                            #{p.id}
                          </span>
                          <h3 className="text-sm font-bold line-clamp-1">
                            {p.name}
                          </h3>
                        </div>
                        {getStatusBadge(p.status)}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <Store className="w-3.5 h-3.5 text-primary" />
                          {p.shop?.name || '—'}
                        </span>
                        {p.brand?.name && (
                          <span className="inline-flex items-center gap-1">
                            <Award className="w-3.5 h-3.5" />
                            {p.brand.name}
                          </span>
                        )}
                      </div>

                      <div className="flex justify-between items-end pt-1">
                        <span className="text-primary font-bold text-sm">
                          {formatCurrency(p.basePrice)}
                        </span>
                        <div className="text-[11px] text-muted-foreground flex items-center gap-2">
                          <span>Kho: {getStockIndicator(p.stock ?? 0)}</span>
                          <span>• Bán: {p.totalSales ?? 0}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 border-t text-xs">
                    <Button
                      variant="ghost"
                      className="rounded-none border-r py-2 h-auto"
                      onClick={() => openDetail(p)}
                    >
                      <Eye className="w-3.5 h-3.5 mr-1.5" /> Chi tiết
                    </Button>
                    {p.status !== 'BANNED' ? (
                      <Button
                        variant="ghost"
                        className="rounded-none py-2 h-auto text-rose-600 hover:text-rose-700"
                        disabled={updatingId === p.id}
                        onClick={() => handleUpdateStatus(p, 'BANNED')}
                      >
                        <Ban className="w-3.5 h-3.5 mr-1.5" /> Gỡ / Khóa
                      </Button>
                    ) : (
                      <Button
                        variant="ghost"
                        className="rounded-none py-2 h-auto text-emerald-600 hover:text-emerald-700"
                        disabled={updatingId === p.id}
                        onClick={() => handleUpdateStatus(p, 'PUBLISHED')}
                      >
                        <CheckCircle className="w-3.5 h-3.5 mr-1.5" /> Mở lại
                      </Button>
                    )}
                  </div>
                </Card>
              ))
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Pagination */}
      {filteredProducts.length > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
          <p className="text-xs text-muted-foreground">
            Hiển thị <b>{startItem}</b>–<b>{endItem}</b> trong tổng số{' '}
            <b>{filteredProducts.length}</b> sản phẩm
          </p>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span>Hiển thị</span>
              <Select
                value={String(pageSize)}
                onValueChange={(v) => {
                  setPageSize(Number(v));
                  setCurrentPage(1);
                }}
              >
                <SelectTrigger className="h-8 w-[72px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="20">20</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="px-2 text-xs font-medium">
                Trang {safePage} / {totalPages}
              </span>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                disabled={safePage >= totalPages}
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Product Detail Dialog */}
      <Dialog
        open={!!detailProduct}
        onOpenChange={(open) => {
          if (!open) setDetailProduct(null);
        }}
      >
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          {detailProduct && (
            <>
              <DialogHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-mono text-muted-foreground">
                    #{detailProduct.id}
                  </span>
                  {getStatusBadge(detailProduct.status)}
                </div>
                <DialogTitle className="text-lg leading-snug">
                  {detailProduct.name}
                </DialogTitle>
                <DialogDescription className="font-mono text-xs">
                  Slug: {detailProduct.slugId || '—'}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-5 pt-2">
                {/* Image gallery */}
                <div className="space-y-2">
                  <div className="relative aspect-video w-full rounded-lg border overflow-hidden bg-muted">
                    <Image
                      src={
                        detailProduct.images?.[activeImageIdx] ||
                        detailProduct.images?.[0] ||
                        '/placeholder-product.png'
                      }
                      fill
                      alt={detailProduct.name}
                      className="object-contain"
                    />
                  </div>
                  {(detailProduct.images?.length ?? 0) > 1 && (
                    <div className="flex items-center gap-2 overflow-x-auto pb-1">
                      <Images className="h-4 w-4 text-muted-foreground shrink-0" />
                      {detailProduct.images.map((img, idx) => (
                        <button
                          key={`${img}-${idx}`}
                          type="button"
                          onClick={() => setActiveImageIdx(idx)}
                          className={`relative h-12 w-12 rounded-md border overflow-hidden shrink-0 cursor-pointer ${
                            idx === activeImageIdx
                              ? 'ring-2 ring-primary'
                              : 'opacity-70 hover:opacity-100'
                          }`}
                        >
                          <Image
                            src={img}
                            fill
                            alt={`${detailProduct.name} ${idx + 1}`}
                            className="object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Metadata grid */}
                <div className="grid gap-3 sm:grid-cols-2 text-sm">
                  <div className="rounded-lg border p-3 space-y-1">
                    <p className="text-xs text-muted-foreground">Giá bán</p>
                    <div className="flex items-baseline gap-2">
                      <span className="text-base font-bold text-primary">
                        {formatCurrency(detailProduct.basePrice)}
                      </span>
                      {detailProduct.virtualPrice != null &&
                        detailProduct.virtualPrice > detailProduct.basePrice && (
                          <span className="text-xs line-through text-muted-foreground">
                            {formatCurrency(detailProduct.virtualPrice)}
                          </span>
                        )}
                    </div>
                  </div>

                  <div className="rounded-lg border p-3 space-y-1">
                    <p className="text-xs text-muted-foreground">
                      Tồn kho &amp; Lượt bán
                    </p>
                    <div className="flex items-center gap-3 text-sm">
                      <span className="inline-flex items-center gap-1">
                        <Package className="h-3.5 w-3.5 text-muted-foreground" />
                        Kho: {getStockIndicator(detailProduct.stock ?? 0)}
                      </span>
                      <span className="text-muted-foreground">|</span>
                      <span>
                        Đã bán: <b>{detailProduct.totalSales ?? 0}</b>
                      </span>
                    </div>
                  </div>

                  <div className="rounded-lg border p-3 space-y-1">
                    <p className="text-xs text-muted-foreground">Gian hàng</p>
                    <p className="font-medium flex items-center gap-1.5">
                      <Store className="h-4 w-4 text-primary" />
                      {detailProduct.shop?.name || '—'}
                    </p>
                  </div>

                  <div className="rounded-lg border p-3 space-y-1">
                    <p className="text-xs text-muted-foreground">Thương hiệu</p>
                    <p className="font-medium flex items-center gap-1.5">
                      <Award className="h-4 w-4 text-muted-foreground" />
                      {detailProduct.brand?.name || '—'}
                    </p>
                  </div>

                  <div className="rounded-lg border p-3 space-y-1 sm:col-span-2">
                    <p className="text-xs text-muted-foreground">Danh mục</p>
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {detailProduct.categories &&
                      detailProduct.categories.length > 0 ? (
                        detailProduct.categories.map((cat) => (
                          <Badge key={cat.id} variant="secondary">
                            {cat.name}
                          </Badge>
                        ))
                      ) : (
                        <span className="text-xs text-muted-foreground">
                          Chưa phân loại
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="rounded-lg border p-3 space-y-1">
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" /> Ngày tạo
                    </p>
                    <p className="text-xs font-medium">
                      {detailProduct.createdAt
                        ? dayjs(detailProduct.createdAt).format(
                            'DD/MM/YYYY HH:mm:ss',
                          )
                        : '—'}
                    </p>
                  </div>

                  <div className="rounded-lg border p-3 space-y-1">
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" /> Cập nhật lần cuối
                    </p>
                    <p className="text-xs font-medium">
                      {detailProduct.updatedAt
                        ? dayjs(detailProduct.updatedAt).format(
                            'DD/MM/YYYY HH:mm:ss',
                          )
                        : '—'}
                    </p>
                  </div>
                </div>

                {/* SKUs if returned by API */}
                {detailProduct.skus && detailProduct.skus.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-muted-foreground uppercase">
                      Phân loại / SKU ({detailProduct.skus.length})
                    </p>
                    <div className="rounded-md border overflow-hidden">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>SKU / Phân loại</TableHead>
                            <TableHead>Giá</TableHead>
                            <TableHead className="text-right">Tồn kho</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {detailProduct.skus.map((sku, idx) => (
                            <TableRow key={sku.id ?? sku.skuCode ?? idx}>
                              <TableCell className="text-xs font-medium">
                                {sku.value || sku.skuCode || `SKU #${idx + 1}`}
                              </TableCell>
                              <TableCell className="text-xs">
                                {formatCurrency(sku.price)}
                              </TableCell>
                              <TableCell className="text-right text-xs">
                                {sku.stock ?? sku.quantity ?? 0}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                )}

                {/* Quick actions */}
                <div className="flex flex-wrap justify-end gap-2 pt-2 border-t">
                  {(detailProduct.status === 'PENDING' ||
                    detailProduct.status === 'DRAFT') && (
                    <Button
                      size="sm"
                      disabled={updatingId === detailProduct.id}
                      onClick={() =>
                        handleUpdateStatus(detailProduct, 'PUBLISHED')
                      }
                    >
                      <CheckCircle className="mr-1.5 h-4 w-4" />
                      Duyệt sản phẩm
                    </Button>
                  )}
                  {detailProduct.status !== 'BANNED' ? (
                    <Button
                      size="sm"
                      variant="destructive"
                      disabled={updatingId === detailProduct.id}
                      onClick={() =>
                        handleUpdateStatus(detailProduct, 'BANNED')
                      }
                    >
                      <Ban className="mr-1.5 h-4 w-4" />
                      Gỡ / Khóa sản phẩm
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      disabled={updatingId === detailProduct.id}
                      onClick={() =>
                        handleUpdateStatus(detailProduct, 'PUBLISHED')
                      }
                    >
                      <CheckCircle className="mr-1.5 h-4 w-4" />
                      Mở lại sản phẩm
                    </Button>
                  )}
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
