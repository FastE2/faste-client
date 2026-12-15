'use client';

import { useEffect, useRef, useState } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { AiConversation, getAiConversations } from '@/services/ai.service';

export function AiHistory({
  onSelect,
  selected,
  disabled,
}: {
  onSelect: (id: string | null) => void;
  selected: string | null;
  disabled: boolean;
}) {
  const [items, setItems] = useState<AiConversation[]>([]);
  const [page, setPage] = useState(0);
  const [more, setMore] = useState(false);
  const [pending, setPending] = useState(true);
  const [error, setError] = useState('');
  const loadingMore = useRef(false);

  useEffect(() => {
    let active = true;
    getAiConversations()
      .then((result) => {
        if (!active) return;
        setItems(result.data);
        setPage(result.meta.page);
        setMore(result.meta.page < result.meta.totalPage);
      })
      .catch(() => {
        if (active) setError('Không thể tải hội thoại.');
      })
      .finally(() => {
        if (active) setPending(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function loadMore() {
    if ((!more && !error) || pending || loadingMore.current) return;
    loadingMore.current = true;
    setPending(true);
    setError('');
    try {
      const result = await getAiConversations(page + 1);
      setItems((previous) => [
        ...previous,
        ...result.data.filter(
          (item) => !previous.some((old) => old.id === item.id),
        ),
      ]);
      setPage(result.meta.page);
      setMore(result.meta.page < result.meta.totalPage);
    } catch {
      setError('Không thể tải hội thoại.');
    } finally {
      setPending(false);
      loadingMore.current = false;
    }
  }

  return (
    <div
      className="min-h-0 flex-1 space-y-1 overflow-y-auto px-3 pb-4"
      onScroll={(event) => {
        const { scrollTop, scrollHeight, clientHeight } = event.currentTarget;
        if (scrollHeight - scrollTop - clientHeight < 80) void loadMore();
      }}
    >
      <Button
        variant="ghost"
        disabled={disabled}
        onClick={() => onSelect(null)}
        className="mb-6 w-full justify-start gap-2"
      >
        <Plus />
        Cuộc trò chuyện mới
      </Button>
      <p className="px-3 pb-2 text-xs font-medium text-muted-foreground">
        Cuộc trò chuyện gần đây
      </p>
      {items.map((item) => (
        <Button
          key={item.id}
          variant="ghost"
          disabled={disabled}
          aria-current={selected === item.id ? 'page' : undefined}
          className={`w-full justify-start font-normal ${selected === item.id ? 'bg-black/5 dark:bg-white/10' : ''}`}
          onClick={() => onSelect(item.id)}
        >
          <span className="truncate">{item.title || 'Cuộc trò chuyện'}</span>
        </Button>
      ))}
      {!pending && !error && items.length === 0 && (
        <p className="text-sm text-muted-foreground">
          Chưa có cuộc trò chuyện. Hãy hỏi AI về sản phẩm bạn cần.
        </p>
      )}
      {pending && (
        <div
          role="status"
          aria-label="Đang tải hội thoại"
          className="space-y-2 px-3"
        >
          {Array.from({ length: page === 0 ? 3 : 1 }, (_, index) => (
            <Skeleton key={index} className="h-9 w-full rounded-lg" />
          ))}
        </div>
      )}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      {more && !pending && (
        <p className="px-3 py-2 text-xs text-muted-foreground">
          Cuộn xuống để xem hội thoại cũ
        </p>
      )}
      {error && (
        <Button variant="ghost" disabled={pending} onClick={loadMore}>
          Thử lại
        </Button>
      )}
    </div>
  );
}
