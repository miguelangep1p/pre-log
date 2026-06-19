import { httpClient } from '@/api/core/http-client';
import { toApiQuery } from '@/api/core/query-builder';
import { AlertLogQueryPayload } from './payloads';
import { AlertLogDetailResponse, AlertLogsResponse } from './responses';

export const alertsLogApi = {
  getLogs: (accessToken: string, query?: AlertLogQueryPayload) =>
    httpClient.get<AlertLogsResponse>('/alert-log', accessToken, toApiQuery(query)),
  getDetail: (accessToken: string, id: string) =>
    httpClient.get<AlertLogDetailResponse>(`/alert-log/${id}`, accessToken),
};
