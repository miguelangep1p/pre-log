import { alertsApi } from '@/api/alerts/client';
import { AlertConfig, AlertEmailSettings, AlertTemplate } from '@/types/contracts';

export const alertsService = {
  getConfigs: (accessToken: string) => alertsApi.getConfigs(accessToken).then((response) => response.data),
  getEmailSettings: (accessToken: string) =>
    alertsApi.getEmailSettings(accessToken).then((response) => response.data),
  saveEmailSettings: (accessToken: string, payload: Pick<AlertEmailSettings, 'subject' | 'body'>) =>
    alertsApi.saveEmailSettings(accessToken, payload).then((response) => response.data),
  updateConfig: (accessToken: string, id: string, body: Partial<AlertConfig>) =>
    alertsApi.updateConfig(accessToken, id, body).then((response) => response.data),
  toggleConfig: (accessToken: string, id: string) =>
    alertsApi.toggleConfig(accessToken, id).then((response) => response.data),
  saveTemplate: (accessToken: string, id: string, body: string) =>
    alertsApi.saveTemplate(accessToken, id, { body }).then((response) => response.data) as Promise<AlertTemplate>,
};
