import type { AxiosAdapter, InternalAxiosRequestConfig } from 'axios';
import { AxiosError } from 'axios';
import { afterEach, describe, expect, it } from 'vitest';
import apiClient from './client';

const original = apiClient.defaults.adapter;
afterEach(() => {
  apiClient.defaults.adapter = original;
});

function failWith(status: number, data: unknown, statusText = ''): AxiosAdapter {
  return (config) =>
    Promise.reject(
      new AxiosError('fail', 'ERR_BAD_RESPONSE', config as InternalAxiosRequestConfig, {}, {
        status,
        statusText,
        data,
        headers: {},
        config: config as InternalAxiosRequestConfig,
      }),
    );
}

describe('apiClient', () => {
  it('uses a 30s timeout and JSON content type', () => {
    expect(apiClient.defaults.timeout).toBe(30000);
    expect(apiClient.defaults.headers['Content-Type']).toBe('application/json');
  });

  it('normalises server errors using detail, then message, then statusText', async () => {
    apiClient.defaults.adapter = failWith(404, { detail: 'Fund not found' });
    await expect(apiClient.get('/x')).rejects.toEqual({ detail: 'Fund not found', status: 404 });

    apiClient.defaults.adapter = failWith(400, { message: 'bad input' });
    await expect(apiClient.get('/x')).rejects.toEqual({ detail: 'bad input', status: 400 });

    apiClient.defaults.adapter = failWith(502, {}, 'Bad Gateway');
    await expect(apiClient.get('/x')).rejects.toEqual({ detail: 'Bad Gateway', status: 502 });
  });

  it('reports an unreachable server with status 0', async () => {
    apiClient.defaults.adapter = (config) =>
      Promise.reject(Object.assign(new Error('Network Error'), { request: {}, config }));
    await expect(apiClient.get('/x')).rejects.toEqual({
      detail: 'Unable to reach the server. Please check your connection.',
      status: 0,
    });
  });

  it('passes successful responses through untouched', async () => {
    apiClient.defaults.adapter = (config) =>
      Promise.resolve({ data: [1], status: 200, statusText: 'OK', headers: {}, config } as never);
    const res = await apiClient.get('/ok');
    expect(res.data).toEqual([1]);
  });
});
