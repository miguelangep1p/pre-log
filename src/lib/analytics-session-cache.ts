const store = new Map<string, unknown>();

export function buildAnalyticsCacheKey(endpoint: string, params: Record<string, string>): string {
  const sorted = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join('&');
  return `${endpoint}?${sorted}`;
}

export function getAnalyticsCache<T>(key: string): T | undefined {
  return store.get(key) as T | undefined;
}

export function setAnalyticsCache<T>(key: string, data: T): void {
  store.set(key, data);
}

export function clearAnalyticsSessionCache(): void {
  store.clear();
}
