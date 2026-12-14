import { beforeEach, describe, expect, it, vi } from 'vitest';
import axiosInstance from '@/utils/axios';
import { API_ENDPOINT } from '@/configs/api';
import { getAdminUserOptions } from './admin-user.service';

vi.mock('@/utils/axios', () => ({ default: { get: vi.fn() } }));
const get = vi.mocked(axiosInstance.get);
const user = { id: 1, name: 'An', email: 'an@example.com' };
beforeEach(() => {
  get.mockReset();
});

describe('admin user options', () => {
  it('fetches all pages without restricting roles or passing unsupported search', async () => {
    get.mockResolvedValueOnce({
      data: { data: { data: [user], totalPage: 2 } },
    });
    get.mockResolvedValueOnce({
      data: { data: { data: [{ ...user, id: 2 }], totalPage: 2 } },
    });
    await expect(getAdminUserOptions()).resolves.toEqual([
      user,
      { ...user, id: 2 },
    ]);
    expect(get).toHaveBeenNthCalledWith(1, API_ENDPOINT.USER.INDEX, {
      params: { page: 1, limit: 100 },
    });
    expect(get).toHaveBeenNthCalledWith(2, API_ENDPOINT.USER.INDEX, {
      params: { page: 2, limit: 100 },
    });
  });
  it('supports an empty user list', async () => {
    get.mockResolvedValue({ data: { data: { data: [], totalPage: 0 } } });
    await expect(getAdminUserOptions()).resolves.toEqual([]);
    expect(get).toHaveBeenCalledOnce();
  });
  it('rejects partial results if a subsequent page fails', async () => {
    get.mockResolvedValueOnce({
      data: { data: { data: [user], totalPage: 2 } },
    });
    get.mockRejectedValueOnce(new Error('network unavailable'));
    await expect(getAdminUserOptions()).rejects.toThrow('network unavailable');
  });
  it('rejects invalid user IDs at the API boundary', async () => {
    get.mockResolvedValue({
      data: { data: { data: [{ ...user, id: -1 }], totalPage: 1 } },
    });
    await expect(getAdminUserOptions()).rejects.toThrow();
  });
});
