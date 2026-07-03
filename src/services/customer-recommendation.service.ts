import { predictionsApi } from "@/api/predictions/client";
import { CustomerRetentionRecommendationResponse } from "@/types/contracts";

export const customerRecommendationService = {
  getCustomerRecommendation: (
    accessToken: string,
    customerId: string,
  ): Promise<CustomerRetentionRecommendationResponse> =>
    predictionsApi
      .getCustomerRecommendation(accessToken, customerId)
      .then((response) => response.data),
};
