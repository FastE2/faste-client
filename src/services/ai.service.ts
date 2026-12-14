import { z } from 'zod';
import { API_ENDPOINT } from '@/configs/api';
import axiosInstance from '@/utils/axios';

const usageMetricsSchema = z.object({
  calls: z.number().int().nonnegative(),
  inputTokens: z.number().nonnegative(),
  outputTokens: z.number().nonnegative(),
  totalTokens: z.number().nonnegative(),
  missingInputCalls: z.number().int().nonnegative(),
  missingOutputCalls: z.number().int().nonnegative(),
});

export const aiMonitorQuerySchema = z.object({
  period: z.enum(['day', 'week', 'month', 'year']).default('month'),
  date: z.iso.date().optional(),
  model: z.string().trim().min(1).max(100).optional(),
  userId: z.number().int().positive().optional(),
  limit: z.number().int().positive().max(100).default(10),
});
export type AiMonitorQuery = z.input<typeof aiMonitorQuerySchema>;

const monitorSchema = z.object({
  status: z.enum(['up', 'down']),
  latencyMs: z.number().int().nonnegative(),
  checkedAt: z.iso.datetime(),
  usage: z.object({
    period: z.enum(['day', 'week', 'month', 'year']),
    timezone: z.string(),
    from: z.iso.datetime(),
    toExclusive: z.iso.datetime(),
    filters: z.object({
      model: z.string().nullable(),
      userId: z.number().int().positive().nullable(),
    }),
    summary: usageMetricsSchema,
    byModel: z.array(
      usageMetricsSchema.extend({ model: z.string().nullable() }),
    ),
    timeline: z.array(
      usageMetricsSchema.extend({ date: z.iso.datetime({ offset: true }) }),
    ),
    topUsers: z.array(
      usageMetricsSchema.extend({
        userId: z.number().int().positive(),
        name: z.string().nullable(),
        email: z.string().nullable(),
      }),
    ),
  }),
});
export type AiMonitor = z.infer<typeof monitorSchema>;

export async function getAiMonitor(params: AiMonitorQuery = {}) {
  const query = aiMonitorQuerySchema.parse(params);
  const response = await axiosInstance.get(API_ENDPOINT.AI.MONITOR, {
    params: query,
    timeout: 10_000,
  });
  return monitorSchema.parse(response.data.data);
}

const chatResponseSchema = z.object({
  conversation_id: z.uuid(),
  message: z.string().trim().min(1),
  status: z.enum(['success', 'error']).default('success'),
  tool_calls: z.array(z.unknown()).optional(),
});

const productSchema = z.object({
  id: z.number().int().positive(),
  name: z.string(),
  base_price: z.number().nonnegative(),
  images: z.array(z.string()),
  shop: z.object({ name: z.string(), slug: z.string() }),
  slugId: z.string().optional(),
});
export type AiProduct = z.infer<typeof productSchema>;

export function getAiProducts(toolCalls: unknown[]): AiProduct[] {
  return toolCalls.flatMap((call) => {
    const result = z
      .object({
        name: z.literal('search_product'),
        result: z.object({
          success: z.literal(true),
          data: z.object({ products: z.array(productSchema) }),
        }),
      })
      .safeParse(call);
    return result.success ? result.data.result.data.products : [];
  });
}

const orderSchema = z.object({
  id: z.number().int().positive(),
  status: z.string(),
  payment_method: z.string(),
  created_at: z.string(),
  items: z.array(
    z.object({
      product_name: z.string(),
      quantity: z.number().int().positive(),
      unit_price: z.number().nonnegative(),
      attributes: z.record(z.string(), z.string()).optional(),
    }),
  ),
});
export type AiOrder = z.infer<typeof orderSchema>;

export function getAiOrders(toolCalls: unknown[]): AiOrder[] {
  return toolCalls.flatMap((call) => {
    const result = z
      .object({
        name: z.literal('get_my_orders'),
        result: z.object({
          success: z.literal(true),
          data: z.object({ orders: z.array(orderSchema) }),
        }),
      })
      .safeParse(call);
    return result.success ? result.data.result.data.orders : [];
  });
}

const chatCommandSchema = z.enum([
  '',
  '/help',
  '/search-product',
  '/my-orders',
]);
export type AiChatCommand = z.infer<typeof chatCommandSchema>;

export async function sendAiMessage(
  message: string,
  locale: string,
  conversationId?: string,
  command: AiChatCommand = '',
) {
  const parsedCommand = chatCommandSchema.parse(command);
  const text = message.trim();
  if (text.length > 1000) throw new Error('Tin nhắn tối đa 1000 ký tự.');
  if (!text && parsedCommand !== '/help' && parsedCommand !== '/my-orders')
    throw new Error('Vui lòng nhập tin nhắn.');
  const response = await axiosInstance.post(
    API_ENDPOINT.AI.CHAT,
    {
      message: text,
      command: parsedCommand,
      context: { locale, current: 'VND' },
      ...(conversationId
        ? { conversation_id: z.uuid().parse(conversationId) }
        : {}),
    },
    { timeout: 65_000 },
  );
  const result = chatResponseSchema.parse(response.data.data);
  return result;
}

const metaSchema = z.object({
  page: z.number().int().positive(),
  totalPage: z.number().int().nonnegative(),
});
const conversationSchema = z.object({
  id: z.uuid(),
  title: z.string().nullable(),
});
const messageSchema = z.object({
  id: z.uuid(),
  role: z.enum(['user', 'assistant', 'system', 'tool']),
  content: z.string(),
  tool_calls: z.array(z.unknown()).optional(),
});

export type AiConversation = z.infer<typeof conversationSchema>;
export type AiMessage = {
  role: 'user' | 'assistant';
  text: string;
  products?: AiProduct[];
  orders?: AiOrder[];
};

export async function getAiConversations(page = 1) {
  const response = await axiosInstance.get(API_ENDPOINT.AI.CONVERSATIONS, {
    params: { page, limit: 15, sortOrder: 'desc' },
  });
  return z
    .object({ data: z.array(conversationSchema), meta: metaSchema })
    .parse(response.data);
}

export async function getAiMessages(conversationId: string, page = 1) {
  const id = z.uuid().parse(conversationId);
  const response = await axiosInstance.get(
    `${API_ENDPOINT.AI.CONVERSATIONS}/${id}/messages`,
    { params: { page, limit: 15, sortOrder: 'desc' } },
  );
  const result = z
    .object({ data: z.array(messageSchema), meta: metaSchema })
    .parse(response.data);
  return {
    ...result,
    data: result.data
      .flatMap((message): AiMessage[] => {
        if (message.role !== 'user' && message.role !== 'assistant') return [];
        const products =
          message.role === 'assistant'
            ? getAiProducts(message.tool_calls ?? [])
            : [];
        const orders =
          message.role === 'assistant'
            ? getAiOrders(message.tool_calls ?? [])
            : [];
        return [
          {
            role: message.role,
            text: message.content,
            ...(products.length ? { products } : {}),
            ...(orders.length ? { orders } : {}),
          },
        ];
      })
      .reverse(),
  };
}
