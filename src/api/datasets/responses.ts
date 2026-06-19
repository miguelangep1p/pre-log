import { DatasetMetadata, DatasetValidationResult, UploadManifestEntry } from '@/types/contracts';

export type CurrentDatasetResponse = DatasetMetadata;
export type UploadsResponse = UploadManifestEntry[];
export type UploadDatasetResponse = DatasetValidationResult;
