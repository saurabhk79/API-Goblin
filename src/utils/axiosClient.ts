import axios from 'axios';
import type { AxiosRequestConfig, AxiosResponse } from 'axios';

export type RawResponse = {
  status: number;
  statusText: string;
  headers: Record<string, string>;
  data: any;
  timeMs: number;
};

const client = axios.create({
  timeout: 30_000,
});

export async function sendRequest(
  config: AxiosRequestConfig
): Promise<RawResponse> {
  const start = performance.now();
  try {
    const resp: AxiosResponse = await client.request(config);
    const timeMs = Math.round(performance.now() - start);
    const headers: Record<string, string> = {};
    Object.keys(resp.headers).forEach(
      (k) => (headers[k] = String((resp.headers as any)[k]))
    );
    return {
      status: resp.status,
      statusText: resp.statusText,
      headers,
      data: resp.data,
      timeMs,
    };
  } catch (err: any) {
    const timeMs = Math.round(performance.now() - start);
    if (err.response) {
      const headers: Record<string, string> = {};
      Object.keys(err.response.headers).forEach(
        (k) => (headers[k] = String((err.response.headers as any)[k]))
      );
      return {
        status: err.response.status,
        statusText: err.response.statusText,
        headers,
        data: err.response.data,
        timeMs,
      };
    }
    throw err;
  }
}

export default client;
