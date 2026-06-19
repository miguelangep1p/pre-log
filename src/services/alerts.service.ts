import { alertsApi } from '@/api/alerts/client';
import { AlertConfig, AlertTemplate } from '@/types/contracts';

export const alertsService = {
  getConfigs: (accessToken: string) => alertsApi.getConfigs(accessToken).then((response) => response.data),
  updateConfig: (accessToken: string, id: string, body: Partial<AlertConfig>) =>
    alertsApi.updateConfig(accessToken, id, body).then((response) => response.data),
  toggleConfig: (accessToken: string, id: string) =>
    alertsApi.toggleConfig(accessToken, id).then((response) => response.data),
  saveTemplate: (accessToken: string, id: string, body: string) =>
    alertsApi.saveTemplate(accessToken, id, { body }).then((response) => response.data) as Promise<AlertTemplate>,
};
