import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ComponentProps } from 'react';
import { AiThread } from './ai-chat-thread';

const mocks = vi.hoisted(() => ({
  textarea: {} as ComponentProps<'textarea'>,
}));
vi.mock('@/components/ui/textarea', () => ({
  Textarea: (props: ComponentProps<'textarea'>) => {
    mocks.textarea = props;
    return <textarea aria-label={props['aria-label']} />;
  },
}));
vi.mock('@/services/ai.service', () => ({
  getAiMessages: vi.fn(),
  sendAiMessage: vi.fn(),
}));

beforeEach(() => {
  renderToStaticMarkup(
    <AiThread initialId={null} locale="vi" onBusyChange={() => {}} />,
  );
});

describe('AI composer keyboard interaction', () => {
  function press(shiftKey = false, isComposing = false, key = 'Enter') {
    const preventDefault = vi.fn();
    const requestSubmit = vi.fn();
    const event = {
      key,
      shiftKey,
      nativeEvent: { isComposing },
      preventDefault,
      currentTarget: { form: { requestSubmit } },
    };
    mocks.textarea.onKeyDown?.(
      event as unknown as Parameters<
        NonNullable<ComponentProps<'textarea'>['onKeyDown']>
      >[0],
    );
    return { preventDefault, requestSubmit };
  }
  it('submits on Enter', () => {
    const result = press();
    expect(result.preventDefault).toHaveBeenCalledOnce();
    expect(result.requestSubmit).toHaveBeenCalledOnce();
  });
  it.each([
    [true, false],
    [false, true],
  ])('preserves newlines and input composition', (shift, composing) => {
    const result = press(shift, composing);
    expect(result.preventDefault).not.toHaveBeenCalled();
    expect(result.requestSubmit).not.toHaveBeenCalled();
  });
  it('leaves other keys alone', () => {
    expect(press(false, false, 'a').requestSubmit).not.toHaveBeenCalled();
  });
});
