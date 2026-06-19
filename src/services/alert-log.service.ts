import { alertsLogApi } from '@/api/alerts-log/client';
import { AlertDetail, AlertLog } from '@/types/contracts';

import { AlertLogQueryPayload } from '@/api/alerts-log/payloads';

export const alertLogService = {
  getLogs: (accessToken: string, query?: AlertLogQueryPayload) =>
    alertsLogApi.getLogs(accessToken, query).then((response) => response.data) as Promise<AlertLog[]>,
  getDetail: (accessToken: string, id: string): Promise<AlertDetail> =>
    alertsLogApi.getDetail(accessToken, id).then((response) => response.data),
};
