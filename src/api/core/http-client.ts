import { appConfig } from '@/lib/config';
import { ApiQuery, ApiResponse } from './api-response';

function buildUrl(path: string, query?: ApiQuery) {
  const url = new URL(`${appConfig.apiBaseUrl.replace(/\/$/, '')}/${path.replace(/^\//, '')}`);

  if (query) {
    Object.entries(query).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '') {
        url.searchParams.set(key, String(value));
      }
    });
  }

  return url.toString();
}

async function parseResponse<TData>(response: Response): Promise<ApiResponse<TData>> {
  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `Request failed with ${response.status}`);
  }

  return { data: (await response.json()) as TData };
}

export const httpClient = {
  get: async <TData>(path: string, accessToken: string, query?: ApiQuery) => {
    const response = await fetch(buildUrl(path, query), {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    return parseResponse<TData>(response);
  },

  json: async <TData>(
    path: string,
    accessToken: string,
    method: 'POST' | 'PATCH',
    body?: unknown,
  ) => {
    const response = await fetch(buildUrl(path), {
      method,
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });

    return parseResponse<TData>(response);
  },

  form: async <TData>(path: string, accessToken: string, body: FormData) => {
    const response = await fetch(buildUrl(path), {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      body,
    });

    return parseResponse<TData>(response);
  },
};
