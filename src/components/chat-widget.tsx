'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowUpRight,
  Bot,
  ChevronRight,
  CircleHelp,
  House,
  MessagesSquare,
  Search,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { useAuthStore } from '@/stores/auth.store';
import { AiHistory } from '@/components/ai-chat-history';
import { AiThread } from '@/components/ai-chat-thread';
import { AiConversation, getAiConversations } from '@/services/ai.service';

const tabs = [
  { id: 'home', label: 'Trang chủ', icon: House },
  { id: 'messages', label: 'Tin nhắn', icon: MessagesSquare },
  { id: 'help', label: 'Trợ giúp', icon: CircleHelp },
] as const;
type Tab = (typeof tabs)[number]['id'];

export function ChatWidget() {
  const user = useAuthStore((state) => state.user);
  const loading = useAuthStore((state) => state.loading);
  return (
    <AiChat
      key={user?.id ?? 'guest'}
      authenticated={!!user}
      loading={loading}
    />
  );
}

function AiChat({
  authenticated,
  loading,
}: {
  authenticated: boolean;
  loading: boolean;
}) {
  const { locale = 'vi' } = useParams<{ locale: string }>();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>('home');
  const [thread, setThread] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [generation, setGeneration] = useState(0);
  const [busy, setBusy] = useState(false);

  function select(id: string | null) {
    setSelected(id);
    setGeneration((value) => value + 1);
    setTab('messages');
    setThread(true);
  }

  return (
    <Popover
      open={open}
      onOpenChange={(value) => {
        setOpen(value);
        if (!value) setBusy(false);
      }}
    >
      <PopoverTrigger asChild>
        <Button
          className="fixed bottom-4 right-4 z-40 size-14 rounded-full bg-[#00b8db] text-[#101214] shadow-lg hover:bg-[#26c6e4]"
          size="icon"
          aria-label="Trò chuyện với FastE AI"
        >
          <Bot className="size-6" aria-hidden="true" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        side="top"
        align="end"
        sideOffset={12}
        aria-label="Hỗ trợ FastE"
        className="dark flex h-[min(48rem,calc(100dvh-6rem))] w-[calc(100vw-2rem)] max-w-[480px] flex-col gap-0 overflow-hidden rounded-3xl border border-[#292b2d] bg-[#141719] p-0 text-[#f4f4f4] shadow-2xl [--muted-foreground:#a3a5a8] [--accent:#292c2f] [--accent-foreground:#f4f4f4] [--destructive:#ff8b8b]"
      >
        <header
          className={`flex shrink-0 items-center justify-between px-5 pt-5 ${tab === 'home' ? 'bg-[#191a19]' : 'pb-4'}`}
        >
          {tab === 'messages' && thread ? (
            <Button
              variant="ghost"
              size="icon"
              aria-label="Quay lại tin nhắn"
              onClick={() => setThread(false)}
              disabled={busy}
            >
              <ArrowLeft />
            </Button>
          ) : (
            <span className="text-sm font-semibold tracking-wide">
              {tab === 'home'
                ? 'FastE'
                : tab === 'messages'
                  ? 'Tin nhắn'
                  : 'Trợ giúp'}
            </span>
          )}
          <Button
            variant="ghost"
            size="icon"
            aria-label="Đóng hỗ trợ"
            onClick={() => setOpen(false)}
          >
            <X className="size-4" />
          </Button>
        </header>
        <div
          className="flex min-h-0 flex-1 flex-col"
          id="faste-support-panel"
          role="region"
          aria-labelledby={`faste-tab-${tab}`}
        >
          {tab === 'home' ? (
            <SupportHome
              authenticated={authenticated}
              loading={loading}
              locale={locale}
              onSelect={select}
              onHelp={() => setTab('help')}
            />
          ) : tab === 'help' ? (
            <div className="space-y-3 overflow-y-auto p-5">
              <h2 className="mb-5 text-xl font-semibold">
                Chúng mình có thể giúp gì?
              </h2>
              <SupportLinks locale={locale} />
              <button
                className="flex w-full items-center justify-between rounded-xl border border-[#303336] p-4 text-left text-sm hover:bg-white/5"
                onClick={() => select(null)}
              >
                Hỏi trợ lý FastE
                <Send className="size-4 text-[#00b8db]" />
              </button>
            </div>
          ) : loading ? (
            <div
              className="space-y-3 p-5"
              role="status"
              aria-label="Đang tải tin nhắn"
            >
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-4/5" />
              <Skeleton className="h-10 w-3/5" />
            </div>
          ) : !authenticated ? (
            <div className="space-y-4 p-5">
              <p className="text-sm text-muted-foreground">
                Đăng nhập để gửi tin nhắn và xem lịch sử hội thoại.
              </p>
              <Button asChild>
                <Link href={`/${locale}/login`}>Đăng nhập</Link>
              </Button>
            </div>
          ) : thread ? (
            <AiThread
              key={`${selected ?? 'new'}-${generation}`}
              initialId={selected}
              locale={locale}
              onBusyChange={setBusy}
            />
          ) : (
            <AiHistory selected={selected} disabled={busy} onSelect={select} />
          )}
        </div>
        <nav
          aria-label="Điều hướng hỗ trợ"
          className="grid shrink-0 grid-cols-3 border-t border-[#303336] bg-[#141719] px-2 py-3"
        >
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              id={`faste-tab-${id}`}
              type="button"
              aria-current={tab === id ? 'page' : undefined}
              aria-controls="faste-support-panel"
              disabled={busy}
              onClick={() => {
                setTab(id);
                if (id === 'messages') setThread(false);
              }}
              className={`flex min-h-12 flex-col items-center justify-center gap-1.5 rounded-lg text-xs transition-colors hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-[#00b8db] disabled:opacity-50 ${tab === id ? 'font-semibold text-[#00b8db]' : 'text-[#a3a5a8]'}`}
            >
              <Icon className="size-5" />
              {label}
            </button>
          ))}
        </nav>
      </PopoverContent>
    </Popover>
  );
}

function SupportLinks({ locale }: { locale: string }) {
  return (
    <>
      <Link
        href={`/${locale}/faq`}
        className="flex items-center justify-between rounded-xl border border-[#303336] p-4 text-sm hover:bg-white/5"
      >
        Câu hỏi thường gặp
        <ArrowUpRight className="size-4 text-[#00b8db]" />
      </Link>
      <Link
        href={`/${locale}/support`}
        className="flex items-center justify-between rounded-xl border border-[#303336] p-4 text-sm hover:bg-white/5"
      >
        Trung tâm hỗ trợ FastE
        <ArrowUpRight className="size-4 text-[#00b8db]" />
      </Link>
    </>
  );
}

function SupportHome({
  authenticated,
  loading,
  locale,
  onSelect,
  onHelp,
}: {
  authenticated: boolean;
  loading: boolean;
  locale: string;
  onSelect: (id: string | null) => void;
  onHelp: () => void;
}) {
  const [recent, setRecent] = useState<AiConversation | null>(null);
  const [pending, setPending] = useState(authenticated);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!authenticated) return;
    let active = true;
    getAiConversations()
      .then((result) => {
        if (active) setRecent(result.data[0] ?? null);
      })
      .catch(() => {
        if (active) setFailed(true);
      })
      .finally(() => {
        if (active) setPending(false);
      });
    return () => {
      active = false;
    };
  }, [authenticated]);
  return (
    <div className="min-h-0 flex-1 overflow-y-auto bg-[linear-gradient(#191a19_0%,#191a19_35%,#141719_35%)] px-5 pb-5">
      <h2 className="px-5 pb-7 pt-14 text-[28px] font-bold leading-tight tracking-tight">
        Bạn cần hỗ trợ?
        <br />
        FastE luôn sẵn sàng.
      </h2>
      <div className="space-y-3">
        <button
          type="button"
          onClick={() => onSelect(null)}
          className="flex w-full items-center justify-between rounded-xl bg-[#00b8db] px-5 py-4 text-left text-sm font-semibold text-[#101214] hover:bg-[#26c6e4]"
        >
          Chat nhanh với AI
          <Send className="size-4" />
        </button>
        {authenticated && (
          <button
            onClick={() => (recent ? onSelect(recent.id) : onSelect(null))}
            disabled={pending || loading}
            className="w-full rounded-xl border border-[#303336] bg-[#141719] p-5 text-left hover:bg-[#1c1f21] disabled:opacity-60"
          >
            <span className="mb-3 block text-sm font-semibold">
              Tin nhắn gần đây
            </span>
            <span className="flex items-center gap-3">
              <Sparkles className="size-7 shrink-0" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm">
                  {pending ? (
                    <Skeleton className="h-4 w-3/4" />
                  ) : failed ? (
                    'Mở cuộc trò chuyện mới'
                  ) : (
                    recent?.title ||
                    (recent
                      ? 'Cuộc trò chuyện với FastE'
                      : 'Bắt đầu trò chuyện với FastE')
                  )}
                </span>
                <span className="mt-1 block text-xs text-[#a3a5a8]">
                  {failed
                    ? 'Chưa tải được lịch sử hội thoại'
                    : 'Trợ lý mua sắm AI của bạn'}
                </span>
              </span>
              <ChevronRight className="size-4 shrink-0 text-[#a3a5a8]" />
            </span>
          </button>
        )}
        <SupportLinks locale={locale} />
        <button
          onClick={onHelp}
          className="w-full rounded-xl border border-[#303336] bg-[#141719] p-2 text-left"
        >
          <span className="flex items-center justify-between rounded-lg bg-[#292c2f] px-3 py-3 text-sm font-semibold">
            Tìm trợ giúp
            <Search className="size-4 text-[#00b8db]" />
          </span>
        </button>
      </div>
    </div>
  );
}
