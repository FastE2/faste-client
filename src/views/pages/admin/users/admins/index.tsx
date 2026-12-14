'use client';

import { useState, useEffect, useMemo } from 'react';
import dayjs from 'dayjs';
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
import { PaginationWithLinks } from '@/components/pagination-table';
import { getAdminAdmins } from '@/services/admin-user.service';
import { TAdminUser } from '@/types/admin/user';

export default function AdminAdminsListPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [admins, setAdmins] = useState<TAdminUser[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const pageSize = 10;

  useEffect(() => {
    const fetchAdmins = async () => {
      setIsLoading(true);
      try {
        const res = await getAdminAdmins({ page: currentPage, limit: pageSize });
        const payload = res?.data ?? res;
        const list = Array.isArray(payload?.data)
          ? payload.data
          : Array.isArray(payload)
            ? payload
            : [];
        setAdmins(list);
        setTotalItems(payload?.totalItem ?? list.length);
      } catch (error) {
        console.error(error);
        toastify.error('Lỗi', 'Không thể tải danh sách quản trị viên');
      } finally {
        setIsLoading(false);
      }
    };
    fetchAdmins();
  }, [currentPage]);

  const filtered = useMemo(() => {
    if (!searchQuery.trim()) return admins;
    const q = searchQuery.toLowerCase();
    return admins.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        String(u.id).includes(q),
    );
  }, [admins, searchQuery]);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Quản trị viên</CardTitle>
        <Input
          placeholder="Tìm theo tên, email..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="max-w-xs"
        />
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Tên</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Số điện thoại</TableHead>
                <TableHead>Vai trò</TableHead>
                <TableHead>Ngày tạo</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8">
                    Đang tải...
                  </TableCell>
                </TableRow>
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    Không có quản trị viên nào
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((admin) => (
                  <TableRow key={admin.id}>
                    <TableCell>#{admin.id}</TableCell>
                    <TableCell className="font-medium">{admin.name}</TableCell>
                    <TableCell>{admin.email}</TableCell>
                    <TableCell>{admin.phoneNumber}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">{admin.role?.name || 'ADMIN'}</Badge>
                    </TableCell>
                    <TableCell>{dayjs(admin.createdAt).format('DD/MM/YYYY')}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
        <PaginationWithLinks page={currentPage} pageSize={pageSize} totalCount={totalItems} />
      </CardContent>
    </Card>
  );
}
