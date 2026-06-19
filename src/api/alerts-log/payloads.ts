import { AlertStatus, RiskLevel } from '@/types/contracts';

export interface AlertLogQueryPayload {
  status?: AlertStatus | 'todos';
  riskLevel?: RiskLevel | 'todos';
  alertType?: string;
  client?: string;
}
