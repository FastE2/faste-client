'use client';

import { useState, useEffect } from 'react';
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
import { getAdminAuditLogs } from '@/services/admin-audit-log.service';

export default function AdminAuditLogsPage() {
  const [entityFilter, setEntityFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [logs, setLogs] = useState<any[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const pageSize = 20;

  useEffect(() => {
    const fetchLogs = async () => {
      setIsLoading(true);
      try {
        const res = await getAdminAuditLogs({
          page: currentPage,
          limit: pageSize,
          ...(entityFilter.trim() ? { entity: entityFilter.trim() } : {}),
        });
        const payload = res?.data ?? res;
        const list = Array.isArray(payload?.data)
          ? payload.data
          : Array.isArray(payload)
            ? payload
            : [];
        setLogs(list);
        setTotalItems(payload?.totalItem ?? list.length);
      } catch (error) {
        console.error(error);
        toastify.error('Lỗi', 'Không thể tải nhật ký hoạt động');
      } finally {
        setIsLoading(false);
      }
    };
    fetchLogs();
  }, [currentPage, entityFilter]);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Nhật ký hoạt động (Audit Logs)</CardTitle>
        <Input
          placeholder="Lọc theo entity (VD: Product, User...)"
          value={entityFilter}
          onChange={(e) => {
            setEntityFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="max-w-xs"
        />
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>User ID</TableHead>
                <TableHead>Hành động</TableHead>
                <TableHead>Entity</TableHead>
                <TableHead>Entity ID</TableHead>
                <TableHead>Thời gian</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8">
                    Đang tải...
                  </TableCell>
                </TableRow>
              ) : logs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    Chưa có nhật ký hoạt động nào
                  </TableCell>
                </TableRow>
              ) : (
                logs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell>#{log.id}</TableCell>
                    <TableCell>#{log.userId}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">{log.action}</Badge>
                    </TableCell>
                    <TableCell>{log.entity}</TableCell>
                    <TableCell>#{log.entityId}</TableCell>
                    <TableCell>{dayjs(log.createdAt).format('DD/MM/YYYY HH:mm:ss')}</TableCell>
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
