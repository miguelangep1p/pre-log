import { httpClient } from "@/api/core/http-client";
import { CustomerRetentionRecommendationApiResponse } from "./responses";

export const predictionsApi = {
  getCustomerRecommendation: (accessToken: string, customerId: string) =>
    httpClient.get<CustomerRetentionRecommendationApiResponse>(
      `/predictions/customers/${encodeURIComponent(customerId)}/recommendation`,
      accessToken,
    ),
};
