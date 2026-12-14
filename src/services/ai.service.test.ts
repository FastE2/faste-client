import { beforeEach, describe, expect, it, vi } from 'vitest';
import axiosInstance from '@/utils/axios';
import { API_ENDPOINT } from '@/configs/api';
import {
  sendAiMessage,
  getAiConversations,
  getAiMessages,
  getAiMonitor,
} from './ai.service';

vi.mock('@/utils/axios', () => ({ default: { post: vi.fn(), get: vi.fn() } }));
const post = vi.mocked(axiosInstance.post);
const get = vi.mocked(axiosInstance.get);
const reply = {
  conversation_id: 'a7f30edc-1a38-44ba-a71c-bb6bbf475ee2',
  message: 'Xin chào',
  status: 'success',
};

beforeEach(() => {
  post.mockReset();
  get.mockReset();
});

describe('sendAiMessage', () => {
  it('accepts 1000 characters and rejects 1001 before calling the API', async () => {
    post.mockResolvedValue({ data: { data: reply } });
    await expect(sendAiMessage('a'.repeat(1000), 'vi')).resolves.toEqual(reply);
    post.mockClear();
    await expect(sendAiMessage('a'.repeat(1001), 'vi')).rejects.toThrow('1000');
    expect(post).not.toHaveBeenCalled();
  });
  it('sends only message and context through the authenticated client', async () => {
    post.mockResolvedValue({ data: { success: true, data: reply } });
    await expect(sendAiMessage(' Chào ', 'vi')).resolves.toEqual(reply);
    expect(post).toHaveBeenCalledWith(
      API_ENDPOINT.AI.CHAT,
      {
        message: 'Chào',
        command: '',
        context: { locale: 'vi', current: 'VND' },
      },
      { timeout: 65_000 },
    );
  });

  it.each(['/help', '/my-orders'] as const)(
    'runs %s without a message in the current conversation',
    async (command) => {
      post.mockResolvedValue({ data: { data: reply } });
      await sendAiMessage('  ', 'vi', reply.conversation_id, command);
      expect(post).toHaveBeenCalledWith(
        API_ENDPOINT.AI.CHAT,
        {
          message: '',
          command,
          conversation_id: reply.conversation_id,
          context: { locale: 'vi', current: 'VND' },
        },
        { timeout: 65_000 },
      );
    },
  );
  it('requests my orders in a new conversation using token identity', async () => {
    post.mockResolvedValue({ data: { data: reply } });
    await sendAiMessage('', 'vi', undefined, '/my-orders');
    expect(post).toHaveBeenCalledWith(
      API_ENDPOINT.AI.CHAT,
      {
        message: '',
        command: '/my-orders',
        context: { locale: 'vi', current: 'VND' },
      },
      { timeout: 65_000 },
    );
  });
  it('sends search text separately from the selected command', async () => {
    post.mockResolvedValue({ data: { data: reply } });
    await sendAiMessage(' tai nghe ', 'vi', undefined, '/search-product');
    expect(post).toHaveBeenCalledWith(
      API_ENDPOINT.AI.CHAT,
      {
        message: 'tai nghe',
        command: '/search-product',
        context: { locale: 'vi', current: 'VND' },
      },
      { timeout: 65_000 },
    );
  });
  it('rejects empty product searches before calling the API', async () => {
    await expect(
      sendAiMessage(' ', 'vi', undefined, '/search-product'),
    ).rejects.toThrow();
    expect(post).not.toHaveBeenCalled();
  });
  it('rejects unsupported tool commands before calling the API', async () => {
    await expect(
      sendAiMessage(
        'Hi',
        'vi',
        undefined,
        '/unknown' as Parameters<typeof sendAiMessage>[3],
      ),
    ).rejects.toThrow();
    expect(post).not.toHaveBeenCalled();
  });
  it('preserves tool failure messages and the saved conversation ID', async () => {
    const failure = {
      ...reply,
      status: 'error',
      message: 'Invalid tool arguments',
    };
    post.mockResolvedValue({ data: { data: failure } });
    await expect(
      sendAiMessage('tai nghe', 'vi', undefined, '/search-product'),
    ).resolves.toEqual(failure);
  });

  it('rejects blank messages without calling the backend', async () => {
    await expect(sendAiMessage('  ', 'vi')).rejects.toThrow();
    expect(post).not.toHaveBeenCalled();
  });

  it.each([{}, { ...reply, status: 'unknown' }, { ...reply, message: '' }])(
    'rejects unusable AI responses',
    async (data) => {
      post.mockResolvedValue({ data: { data } });
      await expect(sendAiMessage('Chào', 'vi')).rejects.toThrow();
    },
  );

  it('propagates request failures', async () => {
    post.mockRejectedValue(new Error('timeout'));
    await expect(sendAiMessage('Chào', 'vi')).rejects.toThrow('timeout');
  });
});

describe('AI conversation API', () => {
  const id = reply.conversation_id;
  const meta = { page: 2, totalPage: 3 };
  it('continues a conversation using the server conversation ID', async () => {
    post.mockResolvedValue({ data: { data: reply } });
    await sendAiMessage('Tiếp tục', 'vi', id);
    expect(post).toHaveBeenCalledWith(
      API_ENDPOINT.AI.CHAT,
      expect.objectContaining({ conversation_id: id }),
      { timeout: 65_000 },
    );
  });
  it('validates conversation IDs before sending a request', async () => {
    await expect(sendAiMessage('Chào', 'vi', 'invalid')).rejects.toThrow();
    await expect(getAiMessages('invalid')).rejects.toThrow();
    expect(post).not.toHaveBeenCalled();
    expect(get).not.toHaveBeenCalled();
  });
  it('reads paginated conversations from the response envelope', async () => {
    const data = [{ id, title: null }];
    get.mockResolvedValue({ data: { data, meta } });
    await expect(getAiConversations(2)).resolves.toEqual({ data, meta });
    expect(get).toHaveBeenCalledWith(API_ENDPOINT.AI.CONVERSATIONS, {
      params: { page: 2, limit: 15, sortOrder: 'desc' },
    });
  });
  it('maps message content in server order and hides internal tool messages', async () => {
    get.mockResolvedValue({
      data: {
        data: [
          { id, role: 'assistant', content: 'Xin chào' },
          { id, role: 'tool', content: 'internal' },
          { id, role: 'user', content: 'Chào' },
        ],
        meta,
      },
    });
    await expect(getAiMessages(id, 2)).resolves.toEqual({
      data: [
        { role: 'user', text: 'Chào' },
        { role: 'assistant', text: 'Xin chào' },
      ],
      meta,
    });
    expect(get).toHaveBeenCalledWith(
      `${API_ENDPOINT.AI.CONVERSATIONS}/${id}/messages`,
      { params: { page: 2, limit: 15, sortOrder: 'desc' } },
    );
  });
  it('restores product cards from assistant message tool_calls', async () => {
    const product = {
      id: 5,
      name: 'RAM Kingston',
      base_price: 996,
      images: ['https://example.com/ram.png', ''],
      shop: { name: 'Shop ABC', slug: 'shopabc' },
    };
    get.mockResolvedValue({
      data: {
        data: [
          {
            id,
            role: 'assistant',
            content: 'RAM Kingston — 996',
            tool_calls: [
              {
                name: 'search_product',
                result: { success: true, data: { products: [product] } },
              },
            ],
          },
          { id, role: 'user', content: '/search-product RAM', tool_calls: [] },
        ],
        meta,
      },
    });
    await expect(getAiMessages(id)).resolves.toEqual({
      data: [
        { role: 'user', text: '/search-product RAM' },
        { role: 'assistant', text: 'RAM Kingston — 996', products: [product] },
      ],
      meta,
    });
  });
  it('rejects malformed history responses', async () => {
    get.mockResolvedValue({ data: { data: [{ id: 'invalid' }], meta } });
    await expect(getAiConversations()).rejects.toThrow();
  });
  it('propagates history access errors', async () => {
    get.mockRejectedValue(new Error('404'));
    await expect(getAiMessages(id)).rejects.toThrow('404');
  });
});

describe('AI monitor', () => {
  const checkedAt = '2026-12-14T08:00:00.000Z';
  const metrics = {
    calls: 3,
    inputTokens: 100,
    outputTokens: 50,
    totalTokens: 150,
    missingInputCalls: 1,
    missingOutputCalls: 0,
  };
  const usage = {
    period: 'month',
    timezone: 'Asia/Ho_Chi_Minh',
    from: '2026-11-30T17:00:00.000Z',
    toExclusive: '2026-12-31T17:00:00.000Z',
    filters: { model: null, userId: null },
    summary: metrics,
    byModel: [{ model: 'gemini', ...metrics }],
    timeline: [{ date: '2026-12-14T00:00:00+07:00', ...metrics }],
    topUsers: [
      { userId: 1, name: 'Admin', email: 'admin@example.com', ...metrics },
    ],
  };
  const monitor = { status: 'up', latencyMs: 24, checkedAt, usage };
  it('reads health and usage using default query parameters', async () => {
    get.mockResolvedValue({ data: { data: monitor } });
    await expect(getAiMonitor()).resolves.toEqual(monitor);
    expect(get).toHaveBeenCalledWith(API_ENDPOINT.AI.MONITOR, {
      params: { period: 'month', limit: 10 },
      timeout: 10_000,
    });
  });
  it('accepts downtime with usage in an HTTP 200 response', async () => {
    const data = {
      ...monitor,
      status: 'down',
      message: 'AI service is unavailable',
    };
    get.mockResolvedValue({ data: { data } });
    await expect(getAiMonitor()).resolves.toEqual({
      ...monitor,
      status: 'down',
    });
  });
  it('passes the selected period, date, model, user and top-user limit', async () => {
    get.mockResolvedValue({ data: { data: monitor } });
    const params = {
      period: 'day' as const,
      date: '2026-12-14',
      model: 'gemini',
      userId: 42,
      limit: 20,
    };
    await getAiMonitor(params);
    expect(get).toHaveBeenCalledWith(API_ENDPOINT.AI.MONITOR, {
      params,
      timeout: 10_000,
    });
  });
  it.each([
    { date: '2026-02-30' },
    { userId: 0 },
    { userId: 1.5 },
    { limit: 101 },
    { limit: 0 },
    { period: 'invalid' },
    { model: ' ' },
  ])('rejects invalid filters before making requests', async (params) => {
    await expect(
      getAiMonitor(params as Parameters<typeof getAiMonitor>[0]),
    ).rejects.toThrow();
    expect(get).not.toHaveBeenCalled();
  });
  it('accepts empty usage with zero totals', async () => {
    const zero = {
      calls: 0,
      inputTokens: 0,
      outputTokens: 0,
      totalTokens: 0,
      missingInputCalls: 0,
      missingOutputCalls: 0,
    };
    const data = {
      ...monitor,
      usage: {
        ...usage,
        summary: zero,
        byModel: [],
        timeline: [],
        topUsers: [],
      },
    };
    get.mockResolvedValue({ data: { data } });
    await expect(getAiMonitor()).resolves.toEqual(data);
  });
  it.each([403, 401, 502, 503])(
    'keeps HTTP %s separate from AI health',
    async (status) => {
      const error = { isAxiosError: true, response: { status } };
      get.mockRejectedValue(error);
      await expect(getAiMonitor()).rejects.toBe(error);
    },
  );
  it('keeps network failures separate from AI downtime', async () => {
    const error = new Error('network unavailable');
    get.mockRejectedValue(error);
    await expect(getAiMonitor()).rejects.toBe(error);
  });
  it.each([
    { ...monitor, latencyMs: -1 },
    { ...monitor, checkedAt: 'invalid' },
    { ...monitor, usage: undefined },
    {
      ...monitor,
      usage: { ...usage, summary: { ...metrics, totalTokens: -1 } },
    },
  ])('rejects malformed monitor data', async (data) => {
    get.mockResolvedValue({ data: { data } });
    await expect(getAiMonitor()).rejects.toThrow();
  });
});

describe('AI product results', () => {
  it('extracts products from successful search tool calls only', async () => {
    const product = {
      id: 5,
      name: 'RAM Kingston',
      base_price: 996,
      images: ['https://example.com/ram.png', ''],
      shop: { name: 'Shop ABC', slug: 'shopabc' },
    };
    const { getAiProducts } = await import('./ai.service');
    expect(
      getAiProducts([
        {
          name: 'search_product',
          result: { success: true, data: { products: [product] } },
        },
        { name: 'help', result: { success: true, data: {} } },
        {
          name: 'search_product',
          result: { success: false, data: { products: [product] } },
        },
        {
          name: 'search_product',
          result: {
            success: true,
            data: { products: [{ ...product, id: 'bad' }] },
          },
        },
      ]),
    ).toEqual([product]);
  });
  it('preserves tool calls in the chat response', async () => {
    const tool_calls = [
      {
        name: 'search_product',
        result: { success: true, data: { products: [] } },
      },
    ];
    post.mockResolvedValue({ data: { data: { ...reply, tool_calls } } });
    await expect(sendAiMessage('RAM', 'vi')).resolves.toMatchObject({
      tool_calls,
    });
  });
});

describe('AI order results', () => {
  const order = {
    id: 13,
    status: 'CANCELLED',
    payment_method: 'SEPAY',
    created_at: '2026-08-27T03:37:35.828000',
    items: [
      {
        product_name: 'Áo Thun Nam',
        quantity: 1,
        unit_price: 150000,
        attributes: { 'Màu sắc': 'Đen' },
      },
    ],
  };
  const call = {
    name: 'get_my_orders',
    result: { success: true, data: { orders: [order] } },
  };
  it('extracts valid orders only from successful tool results', async () => {
    const { getAiOrders } = await import('./ai.service');
    expect(
      getAiOrders([
        call,
        { ...call, result: { success: false, data: { orders: [order] } } },
        { name: 'help' },
        {
          ...call,
          result: {
            success: true,
            data: { orders: [{ ...order, id: 'bad' }] },
          },
        },
      ]),
    ).toEqual([order]);
  });
  it('restores order cards from assistant history', async () => {
    get.mockResolvedValue({
      data: {
        data: [
          {
            id: reply.conversation_id,
            role: 'assistant',
            content: 'Đơn hàng gần đây',
            tool_calls: [call],
          },
          {
            id: reply.conversation_id,
            role: 'user',
            content: '/my-orders',
            tool_calls: [],
          },
        ],
        meta: { page: 1, totalPage: 1 },
      },
    });
    await expect(getAiMessages(reply.conversation_id)).resolves.toMatchObject({
      data: [
        { role: 'user', text: '/my-orders' },
        { role: 'assistant', text: 'Đơn hàng gần đây', orders: [order] },
      ],
    });
  });
});
