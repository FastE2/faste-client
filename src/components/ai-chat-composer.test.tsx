import { renderToStaticMarkup } from 'react-dom/server';
import type { ComponentProps } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AiChatComposer } from './ai-chat-composer';

const mocks = vi.hoisted(() => ({
  textarea: {} as ComponentProps<'textarea'>,
}));
vi.mock('@/components/ui/textarea', () => ({
  Textarea: (props: ComponentProps<'textarea'>) => {
    mocks.textarea = props;
    return <textarea aria-label={props['aria-label']} />;
  },
}));
const onDraftChange = vi.fn();
const onCommandChange = vi.fn();
const onSubmit = vi.fn();
function render(draft = '/', disabled = false) {
  return renderToStaticMarkup(
    <AiChatComposer
      draft={draft}
      command=""
      disabled={disabled}
      onDraftChange={onDraftChange}
      onCommandChange={onCommandChange}
      onSubmit={onSubmit}
    />,
  );
}
function press(key: string, isComposing = false) {
  const preventDefault = vi.fn();
  const requestSubmit = vi.fn();
  const stopPropagation = vi.fn();
  mocks.textarea.onKeyDown?.({
    key,
    nativeEvent: { isComposing },
    preventDefault,
    stopPropagation,
    currentTarget: { form: { requestSubmit } },
  } as unknown as Parameters<
    NonNullable<ComponentProps<'textarea'>['onKeyDown']>
  >[0]);
  return { preventDefault, requestSubmit, stopPropagation };
}
beforeEach(() => vi.clearAllMocks());

describe('slash tool suggestions', () => {
  it('limits the composer to 1000 characters and shows the count', () => {
    const html = render('a'.repeat(1000));
    expect(mocks.textarea.maxLength).toBe(1000);
    expect(html).toContain('1000/1000');
  });
  it('shows tools when slash is typed', () => {
    const html = render();
    expect(html).toContain('role="listbox"');
    expect(html).toContain('/help');
    expect(html).toContain('/search-product');
    expect(html).toContain('/my-orders');
    expect(mocks.textarea['aria-expanded']).toBe(true);
  });
  it('filters partial command names and selects without sending a message', () => {
    const html = render('/he');
    expect(html).toContain('/help');
    expect(html).not.toContain('/search-product');
    const result = press('Enter');
    expect(onCommandChange).toHaveBeenCalledWith('/help');
    expect(onDraftChange).toHaveBeenCalledWith('');
    expect(result.requestSubmit).not.toHaveBeenCalled();
    expect(onSubmit).not.toHaveBeenCalled();
  });
  it('filters and selects my orders from the slash menu', () => {
    const html = render('/my');
    expect(html).toContain('/my-orders');
    expect(html).toContain('Đơn hàng của tôi');
    expect(html).not.toContain('/search-product');
    press('Enter');
    expect(onCommandChange).toHaveBeenCalledWith('/my-orders');
    expect(onDraftChange).toHaveBeenCalledWith('');
    expect(onSubmit).not.toHaveBeenCalled();
  });
  it('supports Tab to select a tool', () => {
    render('/search');
    press('Tab');
    expect(onCommandChange).toHaveBeenCalledWith('/search-product');
  });
  it.each(['ArrowUp', 'ArrowDown'])('handles %s without submitting', (key) => {
    render();
    const result = press(key);
    expect(result.preventDefault).toHaveBeenCalled();
    expect(result.requestSubmit).not.toHaveBeenCalled();
  });
  it('Escape closes the menu without closing the chat popover', () => {
    render();
    const result = press('Escape');
    expect(result.preventDefault).toHaveBeenCalled();
    expect(result.stopPropagation).toHaveBeenCalled();
  });
  it('does not select tools during input composition', () => {
    render('/he');
    press('Enter', true);
    expect(onCommandChange).not.toHaveBeenCalled();
  });
  it('does not submit an unmatched slash command', () => {
    expect(render('/unknown')).toContain('Không có công cụ phù hợp');
    expect(press('Enter').requestSubmit).not.toHaveBeenCalled();
    expect(onCommandChange).not.toHaveBeenCalled();
  });
  it.each(['Hello /help', 'hello', '/help question'])(
    'does not open suggestions inside regular text: %s',
    (draft) => {
      expect(render(draft)).not.toContain('role="listbox"');
    },
  );
  it('separates a pasted command and its text', () => {
    render('');
    mocks.textarea.onChange?.({
      target: { value: '/search-product tai nghe' },
    } as Parameters<NonNullable<ComponentProps<'textarea'>['onChange']>>[0]);
    expect(onCommandChange).toHaveBeenCalledWith('/search-product');
    expect(onDraftChange).toHaveBeenCalledWith('tai nghe');
  });
  it('hides suggestions while disabled', () => {
    expect(render('/', true)).not.toContain('role="listbox"');
  });
});

describe('selected tool indicator', () => {
  it.each(['/help', '/search-product', '/my-orders'] as const)(
    'keeps %s visible in the composer',
    (command) => {
      const html = renderToStaticMarkup(
        <AiChatComposer
          draft=""
          command={command}
          disabled={false}
          onDraftChange={onDraftChange}
          onCommandChange={onCommandChange}
          onSubmit={onSubmit}
        />,
      );
      expect(html).toContain(`role="status">${command}</span>`);
      expect(html).toContain(`aria-label="Bỏ chọn ${command}"`);
      expect(html).toContain('text-[#00b8db]');
      expect(mocks.textarea['aria-describedby']).toBeTruthy();
      expect(mocks.textarea.value).toBe('');
    },
  );
  it('does not show a command badge in automatic mode', () => {
    expect(render('')).not.toContain('Bỏ chọn');
    expect(mocks.textarea['aria-describedby']).toBeUndefined();
  });
});
