import { automationApi } from '@/api/automation/client';
import { AutomationConfig, AutomationExecution } from '@/types/contracts';

export const automationService = {
  getConfig: async (accessToken: string) => (await automationApi.getConfig(accessToken)).data,
  updateConfig: (accessToken: string, body: Partial<AutomationConfig>) =>
    automationApi.updateConfig(accessToken, body).then((response) => response.data),
  runNow: (accessToken: string): Promise<AutomationExecution> =>
    automationApi.runNow(accessToken).then((response) => response.data),
  getHistory: (accessToken: string) =>
    automationApi.getHistory(accessToken).then((response) => response.data),
};
