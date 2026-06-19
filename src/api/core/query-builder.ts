import { ApiQuery, ApiQueryValue } from './api-response';

export function toApiQuery<TPayload extends object>(payload?: TPayload): ApiQuery | undefined {
  if (!payload) {
    return undefined;
  }

  return Object.fromEntries(
    Object.entries(payload).filter(([, value]) => value !== undefined && value !== null && value !== ''),
  ) as Record<string, ApiQueryValue>;
}
