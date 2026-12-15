'use client';

import { FormEvent, useId, useRef, useState } from 'react';
import { ArrowUp, Search, CircleHelp, Package, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { AiChatCommand } from '@/services/ai.service';

const tools: { command: AiChatCommand; label: string; placeholder: string }[] =
  [
    {
      command: '',
      label: 'Tự động',
      placeholder: 'Hỏi FastE hoặc gõ / để chọn công cụ…',
    },
    {
      command: '/search-product',
      label: 'Tìm sản phẩm',
      placeholder: 'Nhập từ khóa sản phẩm cần tìm…',
    },
    {
      command: '/help',
      label: 'Hướng dẫn',
      placeholder: 'Nhấn gửi để xem hướng dẫn sử dụng.',
    },
    {
      command: '/my-orders',
      label: 'Đơn hàng của tôi',
      placeholder: 'Nhấn gửi để xem đơn hàng của bạn.',
    },
  ];

export function AiChatComposer({
  draft,
  command,
  disabled,
  onDraftChange,
  onCommandChange,
  onSubmit,
}: {
  draft: string;
  command: AiChatCommand;
  disabled: boolean;
  onDraftChange: (value: string) => void;
  onCommandChange: (value: AiChatCommand) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  const [active, setActive] = useState(0);
  const [dismissed, setDismissed] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const listId = useId();
  const slash = /^\/[^\s]*$/.test(draft);
  const matches = tools.filter(
    (tool) =>
      tool.command &&
      (tool.command.startsWith(draft.toLowerCase()) ||
        tool.label
          .toLocaleLowerCase('vi')
          .includes(draft.slice(1).toLocaleLowerCase('vi'))),
  );
  const menuOpen = slash && !dismissed && !disabled;
  const selected = Math.min(active, Math.max(0, matches.length - 1));

  function choose(value: AiChatCommand) {
    onCommandChange(value);
    onDraftChange('');
    setDismissed(true);
    inputRef.current?.focus();
  }

  return (
    <div className="px-3 pb-3">
      <form
        onSubmit={(event) => {
          if (slash) {
            event.preventDefault();
            if (matches[selected]) choose(matches[selected].command);
            return;
          }
          onSubmit(event);
        }}
        className="relative mx-auto max-w-2xl rounded-2xl border border-white/15 bg-[#202326] p-2 shadow-sm focus-within:ring-2 focus-within:ring-[#00b8db]/30"
      >
        {menuOpen && (
          <div className="absolute inset-x-0 bottom-full z-10 mb-2 overflow-hidden rounded-xl border border-white/15 bg-[#202326] p-1.5 shadow-xl">
            <p className="px-3 py-2 text-[11px] font-medium text-muted-foreground">
              CÔNG CỤ · ↑↓ để chọn · Enter để dùng
            </p>
            <div id={listId} role="listbox" aria-label="Gợi ý công cụ AI">
              {matches.map((tool, index) => (
                <button
                  key={tool.command}
                  id={`${listId}-${index}`}
                  role="option"
                  type="button"
                  tabIndex={-1}
                  aria-selected={index === selected}
                  onPointerDown={(event) => event.preventDefault()}
                  onMouseEnter={() => setActive(index)}
                  onClick={() => choose(tool.command)}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left ${index === selected ? 'bg-white/10' : 'hover:bg-white/5'}`}
                >
                  {tool.command === '/help' ? (
                    <CircleHelp className="size-4 shrink-0 text-[#00b8db]" />
                  ) : tool.command === '/my-orders' ? (
                    <Package className="size-4 shrink-0 text-[#00b8db]" />
                  ) : (
                    <Search className="size-4 shrink-0 text-[#00b8db]" />
                  )}
                  <span className="min-w-0">
                    <span className="block text-sm font-medium">
                      {tool.label}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {tool.command}
                    </span>
                  </span>
                </button>
              ))}
              {matches.length === 0 && (
                <p
                  className="px-3 py-2 text-sm text-muted-foreground"
                  role="status"
                >
                  Không có công cụ phù hợp.
                </p>
              )}
            </div>
          </div>
        )}
        {command && (
          <div className="px-3 pt-2 pb-1">
            <span className="inline-flex max-w-full items-center gap-1.5 rounded-md border border-[#00b8db]/30 bg-[#00b8db]/10 px-2 py-1 text-xs font-medium text-[#00b8db]">
              <span id={`${listId}-command`} role="status">
                {command}
              </span>
              <button
                type="button"
                aria-label={`Bỏ chọn ${command}`}
                disabled={disabled}
                onClick={() => {
                  onCommandChange('');
                  inputRef.current?.focus();
                }}
                className="rounded p-0.5 hover:bg-[#00b8db]/20 focus-visible:outline-2 focus-visible:outline-[#00b8db] disabled:opacity-50"
              >
                <X className="size-3" />
              </button>
            </span>
          </div>
        )}
        <Textarea
          ref={inputRef}
          aria-label="Tin nhắn cho AI"
          aria-describedby={command ? `${listId}-command` : undefined}
          aria-autocomplete="list"
          aria-haspopup="listbox"
          aria-controls={menuOpen ? listId : undefined}
          aria-expanded={menuOpen}
          aria-activedescendant={
            menuOpen && matches[selected] ? `${listId}-${selected}` : undefined
          }
          placeholder={
            tools.find((tool) => tool.command === command)?.placeholder
          }
          value={draft}
          maxLength={1000}
          disabled={disabled}
          onBlur={() => setDismissed(true)}
          onChange={(event) => {
            const value = event.target.value;
            setActive(0);
            setDismissed(false);
            const typed = tools.find(
              (tool) => tool.command && value.startsWith(`${tool.command} `),
            );
            if (typed) {
              onCommandChange(typed.command);
              onDraftChange(value.slice(typed.command.length).trimStart());
            } else onDraftChange(value);
          }}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return;
            if (menuOpen) {
              if (event.key === 'Escape') {
                event.preventDefault();
                event.stopPropagation();
                setDismissed(true);
                return;
              }
              if (
                matches.length &&
                (event.key === 'ArrowDown' || event.key === 'ArrowUp')
              ) {
                event.preventDefault();
                setActive(
                  (selected +
                    (event.key === 'ArrowDown' ? 1 : -1) +
                    matches.length) %
                    matches.length,
                );
                return;
              }
              if (
                (event.key === 'Enter' && !event.shiftKey) ||
                (event.key === 'Tab' && !event.shiftKey && matches.length)
              ) {
                event.preventDefault();
                if (matches[selected]) choose(matches[selected].command);
                return;
              }
            }
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }}
          className="max-h-36 min-h-16 resize-none border-0 bg-transparent shadow-none focus-visible:ring-0 dark:bg-transparent"
        />
        <div className="flex items-center justify-between px-1 pt-2">
          <Select
            value={command || 'auto'}
            onValueChange={(value) =>
              onCommandChange(
                tools.find((tool) => tool.command === value)?.command ?? '',
              )
            }
            disabled={disabled}
          >
            <SelectTrigger
              aria-label="Chọn công cụ AI"
              className="h-8 w-auto max-w-[75%] gap-2 border-0 bg-transparent text-xs shadow-none"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {tools.map((tool) => (
                <SelectItem
                  key={tool.command || 'auto'}
                  value={tool.command || 'auto'}
                >
                  {tool.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <span
            className="ml-auto mr-2 text-xs tabular-nums text-muted-foreground"
            aria-label={`${draft.length} trên 1000 ký tự`}
          >
            {draft.length}/1000
          </span>
          <Button
            type="submit"
            size="icon"
            className="size-9 rounded-xl bg-[#00b8db] text-[#101214] hover:bg-[#26c6e4]"
            aria-label="Gửi tin nhắn"
            disabled={
              disabled ||
              (!draft.trim() && command !== '/help' && command !== '/my-orders')
            }
          >
            <ArrowUp className="size-5" />
          </Button>
        </div>
      </form>
      <p className="mt-2 text-center text-[11px] text-muted-foreground">
        AI có thể nhầm lẫn. Hãy kiểm tra thông tin sản phẩm trước khi mua.
      </p>
    </div>
  );
}
