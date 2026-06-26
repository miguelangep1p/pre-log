import { AlertConfig } from '@/types/contracts';

export interface UpdateAlertConfigPayload
  extends Partial<Pick<AlertConfig, 'active' | 'channel' | 'riskThreshold' | 'frequency'>> {}

export interface SaveAlertTemplatePayload {
  body: string;
}

export interface SaveAlertEmailSettingsPayload {
  subject: string;
  body: string;
}
