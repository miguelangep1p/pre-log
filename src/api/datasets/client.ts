import { httpClient } from '@/api/core/http-client';
import { UploadDatasetPayload } from './payloads';
import { CurrentDatasetResponse, UploadDatasetResponse, UploadsResponse } from './responses';

export const datasetsApi = {
  current: (accessToken: string) => httpClient.get<CurrentDatasetResponse>('/datasets/current', accessToken),
  uploads: (accessToken: string) => httpClient.get<UploadsResponse>('/datasets/uploads', accessToken),
  upload: (accessToken: string, payload: UploadDatasetPayload) => {
    const formData = new FormData();
    formData.append('file', payload.file);
    return httpClient.form<UploadDatasetResponse>('/datasets/uploads', accessToken, formData);
  },
};
