import { httpClient } from '@/api/core/http-client';
import { UpdateAutomationConfigPayload } from './payloads';
import {
  AutomationConfigResponse,
  AutomationHistoryResponse,
  RunAutomationNowResponse,
} from './responses';

export const automationApi = {
  getConfig: (accessToken: string) =>
    httpClient.get<AutomationConfigResponse>('/automation/config', accessToken),
  updateConfig: (accessToken: string, payload: UpdateAutomationConfigPayload) =>
    httpClient.json<AutomationConfigResponse>('/automation/config', accessToken, 'PATCH', payload),
  runNow: (accessToken: string) =>
    httpClient.json<RunAutomationNowResponse>('/automation/run-now', accessToken, 'POST'),
  getHistory: (accessToken: string) =>
    httpClient.get<AutomationHistoryResponse>('/automation/history', accessToken),
};
