'use client';

import { FormEvent, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Bot, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { AiChatComposer } from '@/components/ai-chat-composer';
import { AiProductResults } from '@/components/ai-product-results';
import { AiOrderResults } from '@/components/ai-order-results';
import {
  AiChatCommand,
  AiMessage,
  getAiMessages,
  getAiProducts,
  getAiOrders,
  sendAiMessage,
} from '@/services/ai.service';
export function AiThread({
  initialId,
  locale,
  onBusyChange,
}: {
  initialId: string | null;
  locale: string;
  onBusyChange: (busy: boolean) => void;
}) {
  const [conversationId, setConversationId] = useState(initialId);
  const [draft, setDraft] = useState('');
  const [command, setCommand] = useState<AiChatCommand>('');
  const [messages, setMessages] = useState<AiMessage[]>([]);
  const [pending, setPending] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(!!initialId);
  const [historyError, setHistoryError] = useState('');
  const [error, setError] = useState('');
  const [oldestPage, setOldestPage] = useState(1);
  const [hasOlder, setHasOlder] = useState(false);
  const [reload, setReload] = useState(0);
  const sending = useRef(false);
  const logRef = useRef<HTMLDivElement>(null);
  const loadingOlder = useRef(false);
  const scrollBeforePrepend = useRef<{ height: number; top: number } | null>(
    null,
  );

  useEffect(() => {
    if (!initialId) return;
    let active = true;
    setHistoryLoading(true);
    setHistoryError('');
    async function load() {
      const result = await getAiMessages(initialId!);
      if (!active) return;
      setMessages(result.data);
      setOldestPage(result.meta.page);
      setHasOlder(result.meta.page < result.meta.totalPage);
    }
    load()
      .catch(() => {
        if (active) setHistoryError('Không thể tải tin nhắn.');
      })
      .finally(() => {
        if (active) setHistoryLoading(false);
      });
    return () => {
      active = false;
    };
  }, [initialId, reload]);

  useLayoutEffect(() => {
    const log = logRef.current;
    if (!log) return;
    if (scrollBeforePrepend.current) {
      const { height, top } = scrollBeforePrepend.current;
      log.scrollTop = top + log.scrollHeight - height;
      scrollBeforePrepend.current = null;
      return;
    }
    if (!historyLoading) log.scrollTop = log.scrollHeight;
  }, [messages, historyLoading]);

  async function loadOlder() {
    if (
      !conversationId ||
      !hasOlder ||
      historyLoading ||
      pending ||
      loadingOlder.current
    )
      return;
    loadingOlder.current = true;
    setHistoryLoading(true);
    setError('');
    try {
      const result = await getAiMessages(conversationId, oldestPage + 1);
      const log = logRef.current;
      if (log)
        scrollBeforePrepend.current = {
          height: log.scrollHeight,
          top: log.scrollTop,
        };
      setMessages((previous) => [...result.data, ...previous]);
      setOldestPage(result.meta.page);
      setHasOlder(result.meta.page < result.meta.totalPage);
    } catch {
      setError('Không thể tải tin nhắn cũ. Vui lòng thử lại.');
    } finally {
      setHistoryLoading(false);
      loadingOlder.current = false;
    }
  }

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = draft.trim();
    if (
      (!text && command !== '/help' && command !== '/my-orders') ||
      sending.current ||
      historyLoading ||
      historyError
    )
      return;
    sending.current = true;
    setPending(true);
    onBusyChange(true);
    setError('');
    setDraft('');
    const previous = messages;
    setMessages([
      ...previous,
      { role: 'user', text: [command, text].filter(Boolean).join(' ') },
    ]);
    try {
      const result = await sendAiMessage(
        text,
        locale,
        conversationId ?? undefined,
        command,
      );
      setConversationId(result.conversation_id);
      setMessages((items) => [
        ...items,
        {
          role: 'assistant',
          text: result.message,
          products: getAiProducts(result.tool_calls ?? []),
          orders: getAiOrders(result.tool_calls ?? []),
        },
      ]);
      if (result.status === 'error') {
        setError(
          'Công cụ chưa thực hiện được yêu cầu. Bạn có thể điều chỉnh nội dung và gửi lại.',
        );
        setDraft(text);
      }
    } catch {
      setMessages(previous);
      setError('Không thể nhận phản hồi từ AI. Bạn có thể gửi lại tin nhắn.');
      setDraft(text);
    } finally {
      sending.current = false;
      setPending(false);
      onBusyChange(false);
    }
  }

  return (
    <>
      <div
        ref={logRef}
        onScroll={(event) => {
          if (event.currentTarget.scrollTop < 80) void loadOlder();
        }}
        className="min-h-0 flex-1 overflow-y-auto px-4 py-5"
        role="log"
        aria-label="Nội dung trò chuyện"
        aria-live="polite"
        aria-busy={pending || historyLoading}
      >
        {hasOlder && !historyLoading && (
          <p className="mb-3 text-center text-xs text-muted-foreground">
            Cuộn lên để xem tin nhắn cũ
          </p>
        )}
        {historyLoading && (
          <div
            role="status"
            aria-label="Đang tải tin nhắn"
            className="mx-auto max-w-2xl space-y-6"
          >
            {messages.length === 0 ? (
              <>
                <Skeleton className="ml-auto h-16 w-3/5 rounded-2xl" />
                <div className="space-y-2">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-4 w-4/5" />
                  <Skeleton className="h-4 w-2/3" />
                </div>
              </>
            ) : (
              <Skeleton className="h-4 w-2/5" />
            )}
          </div>
        )}
        {historyError && (
          <div>
            <p role="alert" className="text-destructive">
              {historyError}
            </p>
            <Button
              variant="ghost"
              onClick={() => setReload((value) => value + 1)}
            >
              Thử lại
            </Button>
          </div>
        )}
        {!initialId && messages.length === 0 && (
          <div className="mx-auto flex h-full max-w-2xl flex-col items-center justify-center pb-4 text-center">
            <Sparkles
              className="mb-5 size-10 text-[#00b8db]"
              strokeWidth={1.5}
            />
            <h2 className="text-xl font-semibold leading-tight">
              Hôm nay bạn muốn tìm gì?
            </h2>
            <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground">
              Cùng FastE tìm sản phẩm phù hợp với nhu cầu và ngân sách của bạn.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {[
                'Tìm quà tặng dưới 500.000đ',
                'Tư vấn chọn tai nghe',
                'Gợi ý đồ dùng gia đình',
              ].map((prompt) => (
                <Button
                  key={prompt}
                  variant="outline"
                  className="h-auto whitespace-normal rounded-xl bg-transparent py-2 text-xs font-normal"
                  onClick={() => setDraft(prompt)}
                >
                  {prompt}
                </Button>
              ))}
            </div>
          </div>
        )}
        {messages.map((message, index) => (
          <div key={index}>
            <div
              className={`mx-auto mb-7 flex max-w-2xl gap-2 ${message.role === 'user' ? 'justify-end pl-8' : ''}`}
            >
              {message.role !== 'user' && (
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#00b8db] text-[#101214]">
                  <Bot className="size-4" aria-hidden="true" />
                </span>
              )}
              <div
                className={`text-sm leading-7 whitespace-pre-wrap break-words ${message.role === 'user' ? 'max-w-[90%] rounded-2xl rounded-tr-sm bg-[#00b8db] px-4 py-3 text-[#101214]' : 'px-1 text-foreground'}`}
              >
                <span
                  className={`mb-1 block text-xs font-medium ${message.role === 'user' ? 'text-[#101214]/70' : 'text-muted-foreground'}`}
                >
                  {message.role === 'user' ? 'Bạn: ' : 'FastE AI: '}
                </span>
                {message.text}
              </div>
            </div>
            {!!message.products?.length && (
              <AiProductResults products={message.products} locale={locale} />
            )}
            {!!message.orders?.length && (
              <AiOrderResults orders={message.orders} locale={locale} />
            )}
          </div>
        ))}
        {pending && (
          <div
            role="status"
            aria-label="AI đang trả lời"
            className="mx-auto flex max-w-2xl gap-2"
          >
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#00b8db] text-[#101214]">
              <Bot className="size-4" aria-hidden="true" />
            </span>
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-4/5" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          </div>
        )}
      </div>
      {error && (
        <p role="alert" className="px-4 pb-3 text-sm text-destructive">
          {error}
        </p>
      )}
      <AiChatComposer
        draft={draft}
        command={command}
        disabled={pending || historyLoading || !!historyError}
        onDraftChange={setDraft}
        onCommandChange={setCommand}
        onSubmit={send}
      />
    </>
  );
}
