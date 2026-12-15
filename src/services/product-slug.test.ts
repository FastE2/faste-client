import { beforeEach, expect, it, vi } from 'vitest';
import axios from 'axios';
import { API_ENDPOINT } from '@/configs/api';
import { getPublicProductSlugId } from './product.service';

vi.mock('axios', () => ({ default: { get: vi.fn() } }));
vi.mock('@/utils/axios', () => ({ default: {} }));
const get = vi.mocked(axios.get);
beforeEach(() => get.mockReset());

it('resolves the public product slug from its ID', async () => {
  get.mockResolvedValue({
    data: { success: true, data: { id: 5, slugId: 'ram-kingston' } },
  });
  await expect(getPublicProductSlugId(5)).resolves.toBe('ram-kingston');
  expect(get).toHaveBeenCalledWith(
    `${API_ENDPOINT.MANAGE_PRODUCT.PRODUCT.PUBLIC}/5`,
  );
});
it('rejects invalid IDs before making a request', async () => {
  await expect(getPublicProductSlugId(-1)).rejects.toThrow();
  expect(get).not.toHaveBeenCalled();
});
it('rejects a product without a usable slug', async () => {
  get.mockResolvedValue({ data: { data: { id: 5 } } });
  await expect(getPublicProductSlugId(5)).rejects.toThrow();
});
