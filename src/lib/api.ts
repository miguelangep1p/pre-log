import { appConfig } from './config';
import {
  AuthenticatedUser,
  CustomerDeteriorationResponse,
  DashboardResponse,
  DatasetMetadata,
  DatasetValidationResult,
  FinancialImpactResponse,
  LateDeliveryResponse,
  UploadManifestEntry,
} from '@/types/contracts';

type QueryValue = string | number | boolean | null | undefined;

function buildUrl(path: string, query?: Record<string, QueryValue>) {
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

async function parseResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `Request failed with ${response.status}`);
  }

  return (await response.json()) as T;
}

export async function apiGet<T>(
  path: string,
  accessToken: string,
  query?: Record<string, QueryValue>,
): Promise<T> {
  const response = await fetch(buildUrl(path, query), {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  return parseResponse<T>(response);
}

export async function uploadDataset(file: File, accessToken: string) {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(buildUrl('/datasets/uploads'), {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
    body: formData,
  });

  return parseResponse<DatasetValidationResult>(response);
}

export const api = {
  me: (accessToken: string) => apiGet<AuthenticatedUser>('/auth/me', accessToken),
  currentDataset: (accessToken: string) =>
    apiGet<DatasetMetadata>('/datasets/current', accessToken),
  uploads: (accessToken: string) => apiGet<UploadManifestEntry[]>('/datasets/uploads', accessToken),
  dashboard: (accessToken: string) => apiGet<DashboardResponse>('/analytics/dashboard', accessToken),
  lateDelivery: (accessToken: string, query?: Record<string, QueryValue>) =>
    apiGet<LateDeliveryResponse>('/analytics/late-delivery', accessToken, query),
  financialImpact: (accessToken: string, query?: Record<string, QueryValue>) =>
    apiGet<FinancialImpactResponse>('/analytics/financial-impact', accessToken, query),
  customerDeterioration: (accessToken: string, query?: Record<string, QueryValue>) =>
    apiGet<CustomerDeteriorationResponse>(
      '/analytics/customer-deterioration',
      accessToken,
      query,
    ),
};
