'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Check, ChevronsUpDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { getAdminUserOptions } from '@/services/admin-user.service';

export default function MonitorUserSelect({
  value,
  onChange,
  adminId,
}: {
  value: number | undefined;
  onChange: (id: number | undefined) => void;
  adminId: number | undefined;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const {
    data: users = [],
    isPending,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['admin-user-options', adminId],
    queryFn: getAdminUserOptions,
    enabled: !!adminId,
    staleTime: 5 * 60_000,
  });
  const selected = users.find((user) => user.id === value);
  const query = search.trim().toLocaleLowerCase('vi');
  const filtered = users.filter((user) =>
    `${user.name} ${user.email}`.toLocaleLowerCase('vi').includes(query),
  );
  function select(id: number | undefined) {
    onChange(id);
    setOpen(false);
    setSearch('');
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          id="ai-user"
          type="button"
          variant="outline"
          className="w-full justify-between font-normal"
          aria-label="Chọn người dùng"
        >
          <span className="truncate">
            {selected
              ? `${selected.name} · ${selected.email}`
              : 'Tất cả người dùng'}
          </span>
          <ChevronsUpDown className="size-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-80 max-w-[calc(100vw-2rem)] p-2"
        aria-label="Danh sách người dùng"
      >
        <Input
          aria-label="Tìm người dùng theo tên hoặc email"
          placeholder="Tìm tên hoặc email…"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="mb-2"
        />
        <div className="max-h-64 space-y-1 overflow-y-auto">
          <Button
            type="button"
            variant="ghost"
            className="w-full justify-start"
            onClick={() => select(undefined)}
          >
            {value === undefined && <Check className="size-4" />}Tất cả người
            dùng
          </Button>
          {isPending && (
            <p role="status" className="p-2 text-sm text-muted-foreground">
              Đang tải người dùng…
            </p>
          )}
          {isError && (
            <div className="p-2">
              <p role="alert" className="text-sm text-destructive">
                Không thể tải người dùng.
              </p>
              <Button type="button" variant="ghost" onClick={() => refetch()}>
                Thử lại
              </Button>
            </div>
          )}
          {!isPending && !isError && filtered.length === 0 && (
            <p role="status" className="p-2 text-sm text-muted-foreground">
              Không tìm thấy người dùng.
            </p>
          )}
          {filtered.map((user) => (
            <Button
              key={user.id}
              type="button"
              variant="ghost"
              className="h-auto w-full justify-start py-2 text-left font-normal"
              onClick={() => select(user.id)}
            >
              {value === user.id && <Check className="size-4 shrink-0" />}
              <span className="min-w-0">
                <span className="block truncate">
                  {user.name || user.email}
                </span>
                <span className="block truncate text-xs text-muted-foreground">
                  {user.email}
                </span>
              </span>
            </Button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
