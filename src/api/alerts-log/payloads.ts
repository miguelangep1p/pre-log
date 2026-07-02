import { AlertModule, AlertOperationalStatus, AlertStatus, RiskLevel } from '@/types/contracts';

export interface AlertLogQueryPayload {
  dispatchStatus?: AlertStatus | 'todos';
  operationalStatus?: AlertOperationalStatus | 'todos';
  sourceModule?: AlertModule | 'todos';
  riskLevel?: RiskLevel | 'todos';
  alertType?: string;
  client?: string;
}

export interface AlertDispatchPayload {
  channel: 'email' | 'whatsapp';
  phone?: string;
}

export interface UpdateAlertStatePayload {
  dispatchStatus?: 'leido';
  operationalStatus?: AlertOperationalStatus;
}
