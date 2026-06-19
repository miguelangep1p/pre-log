export interface ApiResponse<TData> {
  data: TData;
}

export type ApiQueryValue = string | number | boolean | null | undefined;
export type ApiQuery = Record<string, ApiQueryValue>;
