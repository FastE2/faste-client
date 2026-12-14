'use client';

import { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toastify } from '@/components/ToastNotification';
import { getAdminProducts, updateProductStatus } from '@/services/admin-product.service';
import { TAdminProduct } from '@/types/admin/product';
import { formatCurrency } from '@/helpers/currency';
import { CheckCircle, Ban } from 'lucide-react';

export default function AdminProductApprovalPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [products, setProducts] = useState<TAdminProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchPendingProducts = async () => {
    setIsLoading(true);
    try {
      const res = await getAdminProducts({ status: 'DRAFT' });
      const payload = res?.data ?? res;
      const list = Array.isArray(payload?.data)
        ? payload.data
        : Array.isArray(payload)
          ? payload
          : [];
      setProducts(list);
    } catch (error) {
      console.error(error);
      toastify.error('Lỗi', 'Không thể tải danh sách sản phẩm chờ duyệt');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingProducts();
  }, []);

  const filtered = useMemo(() => {
    if (!searchQuery.trim()) return products;
    const q = searchQuery.toLowerCase();
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.shop?.name?.toLowerCase().includes(q) ||
        String(p.id).includes(q),
    );
  }, [products, searchQuery]);

  const handleAction = async (id: number, status: 'PUBLISHED' | 'BANNED') => {
    try {
      await updateProductStatus(id, status);
      toastify.success(
        'Thành công',
        status === 'PUBLISHED' ? 'Đã duyệt sản phẩm' : 'Đã từ chối/khóa sản phẩm',
      );
      fetchPendingProducts();
    } catch (error) {
      console.error(error);
      toastify.error('Lỗi', 'Không thể cập nhật trạng thái sản phẩm');
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Duyệt sản phẩm</CardTitle>
        <Input
          placeholder="Tìm theo tên sản phẩm, shop..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="max-w-xs"
        />
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Tên sản phẩm</TableHead>
                <TableHead>Giá cơ bản</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead className="text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8">
                    Đang tải...
                  </TableCell>
                </TableRow>
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                    Không có sản phẩm chờ duyệt
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell>#{product.id}</TableCell>
                    <TableCell className="font-medium">{product.name}</TableCell>
                    <TableCell>{formatCurrency(product.basePrice)}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">{product.status}</Badge>
                    </TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button
                        size="sm"
                        onClick={() => handleAction(product.id, 'PUBLISHED')}
                      >
                        <CheckCircle className="mr-1 h-4 w-4" /> Duyệt
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleAction(product.id, 'BANNED')}
                      >
                        <Ban className="mr-1 h-4 w-4" /> Từ chối
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
