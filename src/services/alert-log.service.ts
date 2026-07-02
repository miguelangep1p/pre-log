import { alertsLogApi } from '@/api/alerts-log/client';
import { AlertDispatchPayload, AlertLogQueryPayload, UpdateAlertStatePayload } from '@/api/alerts-log/payloads';
import { AlertDetail, AlertDispatchResponse, AlertLog } from '@/types/contracts';

export const alertLogService = {
  getLogs: (accessToken: string, query?: AlertLogQueryPayload) =>
    alertsLogApi.getLogs(accessToken, query).then((response) => response.data) as Promise<AlertLog[]>,
  getDetail: (accessToken: string, id: string): Promise<AlertDetail> =>
    alertsLogApi.getDetail(accessToken, id).then((response) => response.data),
  dispatch: (accessToken: string, id: string, payload: AlertDispatchPayload): Promise<AlertDispatchResponse> =>
    alertsLogApi.dispatch(accessToken, id, payload).then((response) => response.data),
  updateState: (accessToken: string, id: string, payload: UpdateAlertStatePayload): Promise<AlertDetail> =>
    alertsLogApi.updateState(accessToken, id, payload).then((response) => response.data),
};
