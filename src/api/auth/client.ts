import { httpClient } from '@/api/core/http-client';
import { AuthMeResponse } from './responses';

export const authApi = {
  me: (accessToken: string) => httpClient.get<AuthMeResponse>('/auth/me', accessToken),
};
