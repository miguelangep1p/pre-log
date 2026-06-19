import { AutomationConfig } from '@/types/contracts';

export interface UpdateAutomationConfigPayload
  extends Partial<Pick<AutomationConfig, 'active' | 'frequency' | 'scheduledTime' | 'customCron' | 'keepManualUpload'>> {}
