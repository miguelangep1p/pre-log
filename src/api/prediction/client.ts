import { httpClient } from '@/api/core/http-client';
import { PredictivePrioritizationResponse } from './responses';

export const predictionApi = {
  getPrioritization: (accessToken: string) =>
    httpClient.get<PredictivePrioritizationResponse>('/predictions/prioritization', accessToken),
};
