import { httpClient } from '@/api/core/http-client';
import { SaveAlertEmailSettingsPayload, SaveAlertTemplatePayload, UpdateAlertConfigPayload } from './payloads';
import {
  AlertConfigResponse,
  AlertConfigsResponse,
  AlertEmailSettingsResponse,
  AlertTemplateResponse,
} from './responses';

export const alertsApi = {
  getConfigs: (accessToken: string) =>
    httpClient.get<AlertConfigsResponse>('/alerts/configs', accessToken),
  getEmailSettings: (accessToken: string) =>
    httpClient.get<AlertEmailSettingsResponse>('/alerts/email-settings', accessToken),
  saveEmailSettings: (accessToken: string, payload: SaveAlertEmailSettingsPayload) =>
    httpClient.json<AlertEmailSettingsResponse>('/alerts/email-settings', accessToken, 'PATCH', payload),
  updateConfig: (accessToken: string, id: string, payload: UpdateAlertConfigPayload) =>
    httpClient.json<AlertConfigResponse>(`/alerts/configs/${id}`, accessToken, 'PATCH', payload),
  toggleConfig: (accessToken: string, id: string) =>
    httpClient.json<AlertConfigResponse>(`/alerts/configs/${id}/toggle`, accessToken, 'POST'),
  saveTemplate: (accessToken: string, id: string, payload: SaveAlertTemplatePayload) =>
    httpClient.json<AlertTemplateResponse>(`/alerts/templates/${id}`, accessToken, 'PATCH', payload),
};
