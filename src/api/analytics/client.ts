import { httpClient } from '@/api/core/http-client';
import { toApiQuery } from '@/api/core/query-builder';
import {
  CustomerDeteriorationQueryPayload,
  FinancialImpactQueryPayload,
  LateDeliveryQueryPayload,
} from './payloads';
import {
  CustomerDeteriorationAnalyticsResponse,
  DashboardAnalyticsResponse,
  FinancialImpactAnalyticsResponse,
  LateDeliveryAnalyticsResponse,
} from './responses';

export const analyticsApi = {
  dashboard: (accessToken: string) =>
    httpClient.get<DashboardAnalyticsResponse>('/analytics/dashboard', accessToken),
  lateDelivery: (accessToken: string, query?: LateDeliveryQueryPayload) =>
    httpClient.get<LateDeliveryAnalyticsResponse>('/analytics/late-delivery', accessToken, toApiQuery(query)),
  financialImpact: (accessToken: string, query?: FinancialImpactQueryPayload) =>
    httpClient.get<FinancialImpactAnalyticsResponse>('/analytics/financial-impact', accessToken, toApiQuery(query)),
  customerDeterioration: (accessToken: string, query?: CustomerDeteriorationQueryPayload) =>
    httpClient.get<CustomerDeteriorationAnalyticsResponse>(
      '/analytics/customer-deterioration',
      accessToken,
      toApiQuery(query),
    ),
};
