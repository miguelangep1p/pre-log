export type UserRole = 'admin' | 'analyst' | 'viewer';

export interface AuthenticatedUser {
  sub: string;
  email?: string;
  name?: string;
  preferredUsername?: string;
  roles: UserRole[];
}

export interface ModuleCoverageEntry {
  eligible: number;
  total: number;
  percentage: number;
}

export interface DatasetCoverage {
  lateDelivery: ModuleCoverageEntry;
  financialImpact: ModuleCoverageEntry;
  customerDeterioration: ModuleCoverageEntry;
}

export interface RequiredColumnStatus {
  column: string;
  present: boolean;
}

export interface OrderAvailability {
  lateDelivery: boolean;
  financialImpact: boolean;
  customerDeterioration: boolean;
}

export interface OrderPreview {
  orderId: string;
  customerId: string | null;
  orderDate: string | null;
  shippingDate: string | null;
  daysShippingReal: number | null;
  daysShipmentScheduled: number | null;
  shippingMode: string | null;
  orderRegion: string | null;
  market: string | null;
  categoryName: string | null;
  sales: number | null;
  benefitPerOrder: number | null;
  orderProfitPerOrder: number | null;
  lateDeliveryRisk: number | null;
  customerSegment: string | null;
  completeness: number;
  availability: OrderAvailability;
}

export type StorageStatus = 'stored' | 'failed';

export interface DatasetValidationResult {
  uploadId: string;
  filename: string;
  detectedPeriod: string | null;
  filenameValid: boolean;
  totalRows: number;
  acceptedRows: number;
  rejectedRows: number;
  insertedRows: number;
  updatedRows: number;
  duplicateRows: number;
  requiredColumns: RequiredColumnStatus[];
  warnings: string[];
  errors: string[];
  coverage: DatasetCoverage;
  previewRows: OrderPreview[];
  storageKey: string | null;
  contentType: string | null;
  fileSizeBytes: number | null;
  storageStatus: StorageStatus | null;
}

export interface UploadManifestEntry {
  id: string;
  filename: string;
  detectedPeriod: string | null;
  uploadedBy: string;
  uploadedAt: string;
  totalRows: number;
  acceptedRows: number;
  rejectedRows: number;
  insertedRows: number;
  updatedRows: number;
  duplicateRows: number;
  warnings: string[];
  errors: string[];
  coverage: DatasetCoverage;
  storageKey: string | null;
  contentType: string | null;
  fileSizeBytes: number | null;
  storageStatus: StorageStatus | null;
}

export interface DatasetMetadata {
  rowCount: number;
  uploadCount: number;
  lastUpdatedAt: string | null;
  coverage: DatasetCoverage;
}

export interface DashboardResponse {
  summary: {
    totalRevenue: number;
    totalShipments: number;
    onTimeRate: number;
    lateOrders: number;
  };
  marketBreakdown: Array<{ label: string; value: number }>;
  regionBreakdown: Array<{ label: string; value: number }>;
  categoryBreakdown: Array<{ label: string; value: number }>;
}

export interface LateDeliveryResponse {
  summary: {
    total: number;
    high: number;
    medium: number;
    low: number;
    highPercent: number;
    mediumPercent: number;
    lowPercent: number;
  };
  chartData: Array<{ name: string; value: number }>;
  filters: {
    shippingModes: string[];
    regions: string[];
  };
  rows: Array<{
    orderId: string;
    region: string | null;
    shippingMode: string | null;
    daysReal: number | null;
    daysScheduled: number | null;
    difference: number;
    riskLevel: 'HIGH' | 'MEDIUM' | 'LOW';
    completeness: number;
    availability: OrderAvailability;
  }>;
  pagination: {
    page: number;
    pageSize: number;
    total: number;
  };
}

export interface FinancialImpactResponse {
  summary: {
    totalLoss: number;
    critical: number;
    avgRatio: number;
  };
  chartData: Array<{
    x: number;
    y: number;
    impact: 'Alto' | 'Medio' | 'Bajo';
    orderId: string;
  }>;
  filters: {
    shippingModes: string[];
  };
  rows: Array<{
    orderId: string;
    sales: number | null;
    benefit: number | null;
    profit: number | null;
    profitabilityRatio: number;
    impact: 'Alto' | 'Medio' | 'Bajo';
    potentialLoss: number;
    riskLevel: 'HIGH' | 'MEDIUM' | 'LOW';
    shippingMode: string | null;
    critical: boolean;
    completeness: number;
    availability: OrderAvailability;
  }>;
  pagination: {
    page: number;
    pageSize: number;
    total: number;
  };
}

export interface CustomerDeteriorationResponse {
  summary: {
    total: number;
    enDeterioro: number;
    enRiesgo: number;
    estable: number;
  };
  chartData: Array<{ name: string; value: number }>;
  filters: {
    segments: string[];
  };
  rows: Array<{
    customerId: string;
    segment: string | null;
    totalOrders: number;
    accumulatedDelays: number;
    purchaseFrequency: number;
    status: 'En Deterioro' | 'En Riesgo' | 'Estable';
  }>;
  pagination: {
    page: number;
    pageSize: number;
    total: number;
  };
}
