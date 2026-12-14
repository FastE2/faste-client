'use client';

import { useState, useEffect } from 'react';
import dayjs from 'dayjs';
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
import {
  getAdminNotifications,
  sendAdminNotification,
  TNotificationSendInput,
} from '@/services/admin-notification.service';
import { Send } from 'lucide-react';

export default function AdminSendNotificationPage() {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [link, setLink] = useState('/');
  const [type, setType] = useState<TNotificationSendInput['type']>('SYSTEM');
  const [userId, setUserId] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [history, setHistory] = useState<any[]>([]);

  const fetchHistory = async () => {
    try {
      const res = await getAdminNotifications({ page: 1, limit: 20 });
      const payload = res?.data ?? res;
      const list = Array.isArray(payload?.data)
        ? payload.data
        : Array.isArray(payload)
          ? payload
          : [];
      setHistory(list);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSending(true);
    try {
      const res = await sendAdminNotification({
        title,
        content,
        type,
        link: link || '/',
        ...(userId.trim() ? { userId: Number(userId) } : {}),
      });
      const count = res?.data?.count ?? res?.count ?? 1;
      toastify.success('Thành công', `Đã gửi thông báo tới ${count} người dùng`);
      setTitle('');
      setContent('');
      setUserId('');
      fetchHistory();
    } catch (error) {
      console.error(error);
      toastify.error('Lỗi', 'Không thể gửi thông báo');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Gửi thông báo</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSend} className="space-y-4 max-w-xl">
            <Input
              placeholder="Tiêu đề thông báo"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
            <textarea
              className="w-full min-h-24 rounded-md border px-3 py-2 text-sm bg-background"
              placeholder="Nội dung thông báo"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
            />
            <div className="grid grid-cols-3 gap-3">
              <select
                className="border rounded-md px-3 py-2 text-sm bg-background"
                value={type}
                onChange={(e) => setType(e.target.value as TNotificationSendInput['type'])}
              >
                <option value="SYSTEM">SYSTEM</option>
                <option value="MARKETING">MARKETING</option>
                <option value="ORDER_UPDATE">ORDER_UPDATE</option>
              </select>
              <Input
                placeholder="Link (mặc định /)"
                value={link}
                onChange={(e) => setLink(e.target.value)}
              />
              <Input
                type="number"
                placeholder="User ID (bỏ trống = tất cả)"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
              />
            </div>
            <Button type="submit" disabled={isSending}>
              <Send className="mr-2 h-4 w-4" /> {isSending ? 'Đang gửi...' : 'Gửi thông báo'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Lịch sử thông báo gần đây</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tiêu đề</TableHead>
                  <TableHead>Loại</TableHead>
                  <TableHead>Người nhận</TableHead>
                  <TableHead>Thời gian</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {history.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-6 text-muted-foreground">
                      Chưa có thông báo nào
                    </TableCell>
                  </TableRow>
                ) : (
                  history.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{item.title}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">{item.type}</Badge>
                      </TableCell>
                      <TableCell>{item.user?.email || `User #${item.userId}`}</TableCell>
                      <TableCell>{dayjs(item.createdAt).format('DD/MM/YYYY HH:mm')}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
