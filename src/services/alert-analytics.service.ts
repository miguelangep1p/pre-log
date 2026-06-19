import { alertsAnalyticsApi } from '@/api/alerts-analytics/client';
import { AlertAnalyticsSummary } from '@/types/contracts';

export const alertAnalyticsService = {
  getAnalytics: (accessToken: string): Promise<AlertAnalyticsSummary> =>
    alertsAnalyticsApi.getAnalytics(accessToken).then((response) => response.data),
};
