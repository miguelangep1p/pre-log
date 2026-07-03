export type UserRole = "admin" | "analyst" | "viewer";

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

export type StorageStatus = "stored" | "failed";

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

export interface DashboardGlobePoint {
  id: string;
  orderId: string;
  label: string;
  region: string | null;
  latitude: number;
  longitude: number;
  source: "ship" | "region";
  weight: number;
  lateDeliveryRisk: number | null;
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
  globePoints: DashboardGlobePoint[];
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
    riskLevel: "HIGH" | "MEDIUM" | "LOW";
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
    impact: "Alto" | "Medio" | "Bajo";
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
    impact: "Alto" | "Medio" | "Bajo";
    potentialLoss: number;
    riskLevel: "HIGH" | "MEDIUM" | "LOW";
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
    status: "En Deterioro" | "En Riesgo" | "Estable";
  }>;
  pagination: {
    page: number;
    pageSize: number;
    total: number;
  };
}

export type RiskLevel = "low" | "medium" | "high" | "critical";
export type AlertChannel = "whatsapp" | "email" | "both";
export type AlertModule =
  "lateDelivery" | "financialImpact" | "customerDeterioration";
export type AlertStatus = "pendiente" | "enviado" | "fallido" | "leido";
export type AlertOperationalStatus =
  "nueva" | "en_revision" | "resuelta" | "cerrada" | "descartada";
export type AutomationStatus =
  "exitosa" | "fallida" | "pendiente" | "en_proceso";

export interface PredictionResult {
  id: string;
  modelName: string;
  targetType: "order" | "client" | "financial";
  targetId: string;
  clientName: string;
  orderId?: string;
  probability: number;
  riskLevel: RiskLevel;
  mainFactor: string;
  recommendation: string;
  createdAt: string;
}

export interface CustomerRetentionRecommendationResponse {
  customerId: string;
  clientName: string;
  segment: string | null;
  generatedAt: string;
  riskPrediction: {
    modelName: string | null;
    probability: number | null;
    riskLevel: RiskLevel | null;
    mainFactor: string | null;
    baseRecommendation: string | null;
  };
  snapshot: {
    totalOrders: number;
    delayedOrders: number;
    delayedOrdersPercentage: number;
    accumulatedDelays: number;
    averageDaysBetweenOrders: number | null;
    daysSinceLastOrder: number | null;
    lastOrderDate: string | null;
    totalSales: number;
    averageSales: number;
    averageProfitPerOrder: number;
    averageDelayGapDays: number | null;
    salesFromDelayedOrders: number;
  };
  recentOrders: Array<{
    orderId: string;
    orderDate: string | null;
    shippingMode: string | null;
    orderRegion: string | null;
    market: string | null;
    sales: number | null;
    orderProfitPerOrder: number | null;
    lateDeliveryRisk: number | null;
    delayGapDays: number | null;
  }>;
  summary: string;
  recommendedActions: string[];
  serviceFocus: string[];
  retentionPriority: RiskLevel;
  rationale: string;
}

export interface AutomationConfig {
  active: boolean;
  frequency: "diaria" | "semanal" | "personalizada";
  scheduledTime: string;
  customCron?: string;
  keepManualUpload: boolean;
  lastRunStatus: AutomationStatus;
  lastRunAt: string | null;
  processedRecords: number;
}

export interface AutomationExecution {
  id: string;
  executedAt: string;
  type: "automatica" | "manual";
  status: AutomationStatus;
  processedRecords: number;
  filename: string;
  duration: string;
  observation: string;
}

export interface AlertTemplate {
  id: string;
  body: string;
  variables: string[];
  updatedAt: string;
}

export interface AlertConfig {
  id: string;
  sourceModule: AlertModule;
  alertType: string;
  description: string;
  active: boolean;
  channel: AlertChannel;
  riskThreshold: Exclude<RiskLevel, "low">;
  frequency: "inmediata" | "diaria" | "por_lote";
  template: AlertTemplate;
  updatedAt: string;
}

export interface AlertEmailSettings {
  subject: string;
  body: string;
  variables: string[];
  updatedAt: string;
}

export interface AlertEventTimeline {
  event: string;
  timestamp: string;
}

export interface ChannelDispatchResult {
  ok: boolean;
  error?: string;
  messageId?: string;
}

export interface AlertDispatchChannelResults {
  email?: ChannelDispatchResult;
  whatsapp?: ChannelDispatchResult;
}

export interface AlertDispatchResponse {
  alertId: string;
  message: string;
  dispatchStatus: AlertStatus;
  results: AlertDispatchChannelResults;
  testDestinationEmail?: string | null;
  testDestinationPhone?: string | null;
  whatsappTemplateName?: string;
  whatsappTemplatePreview?: string;
}

export interface AlertLog {
  id: string;
  alertCode: string;
  sourceModule: AlertModule;
  sourceActive: boolean;
  clientName: string;
  clientPhone?: string | null;
  orderId?: string;
  alertType: string;
  riskLevel: RiskLevel;
  probability: number;
  channel: AlertChannel;
  message: string;
  dispatchStatus: AlertStatus;
  operationalStatus: AlertOperationalStatus;
  createdAt: string;
  updatedAt: string;
}

export interface AlertDetail extends AlertLog {
  configId?: string;
  modelName: string;
  mainFactor: string;
  recommendation: string;
  timeline: AlertEventTimeline[];
  dispatchResults?: AlertDispatchChannelResults;
  notifiedAt?: string | null;
  readAt?: string | null;
  resolvedAt?: string | null;
  closedAt?: string | null;
  testDestinationEmail?: string | null;
  testDestinationPhone?: string | null;
  whatsappTemplateName?: string;
  whatsappTemplatePreview?: string;
}

export interface AlertLogFilters {
  dispatchStatus?: AlertStatus | "todos";
  operationalStatus?: AlertOperationalStatus | "todos";
  sourceModule?: AlertModule | "todos";
  alertType?: string;
  riskLevel?: RiskLevel | "todos";
  client?: string;
}

export interface AlertAnalyticsSummary {
  sentToday: number;
  failed: number;
  read: number;
  criticalClients: number;
  alertsByModule: Array<{ label: string; value: number }>;
  alertsByType: Array<{ label: string; value: number }>;
  alertsByDispatchStatus: Array<{ label: string; value: number }>;
  alertsByOperationalStatus: Array<{ label: string; value: number }>;
  alertsLast7Days: Array<{ label: string; value: number }>;
  topClients: TopRecurringClient[];
}

export interface TopRecurringClient {
  clientName: string;
  alertCount: number;
  lastAlertAt: string;
  currentRisk: RiskLevel;
  recommendedAction: string;
}
