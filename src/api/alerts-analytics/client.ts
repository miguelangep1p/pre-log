import { httpClient } from '@/api/core/http-client';
import { AlertsAnalyticsResponse } from './responses';

export const alertsAnalyticsApi = {
  getAnalytics: (accessToken: string) =>
    httpClient.get<AlertsAnalyticsResponse>('/alert-analytics', accessToken),
};
