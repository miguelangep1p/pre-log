import { predictionApi } from '@/api/prediction/client';
import { PredictionResult } from '@/types/contracts';

export const predictivePrioritizationService = {
  getPrioritization: (accessToken: string): Promise<PredictionResult[]> =>
    predictionApi.getPrioritization(accessToken).then((response) => response.data),
};
