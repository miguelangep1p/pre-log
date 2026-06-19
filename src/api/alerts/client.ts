import { httpClient } from '@/api/core/http-client';
import { SaveAlertTemplatePayload, UpdateAlertConfigPayload } from './payloads';
import { AlertConfigResponse, AlertConfigsResponse, AlertTemplateResponse } from './responses';

export const alertsApi = {
  getConfigs: (accessToken: string) =>
    httpClient.get<AlertConfigsResponse>('/alerts/configs', accessToken),
  updateConfig: (accessToken: string, id: string, payload: UpdateAlertConfigPayload) =>
    httpClient.json<AlertConfigResponse>(`/alerts/configs/${id}`, accessToken, 'PATCH', payload),
  toggleConfig: (accessToken: string, id: string) =>
    httpClient.json<AlertConfigResponse>(`/alerts/configs/${id}/toggle`, accessToken, 'POST'),
  saveTemplate: (accessToken: string, id: string, payload: SaveAlertTemplatePayload) =>
    httpClient.json<AlertTemplateResponse>(`/alerts/templates/${id}`, accessToken, 'PATCH', payload),
};
