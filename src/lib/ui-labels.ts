export const MODULE_LABELS = {
  lateDelivery: 'Riesgo de entrega',
  financialImpact: 'Impacto financiero',
  customerDeterioration: 'Deterioro del cliente',
} as const;

const RISK_LEVEL_LABELS: Record<string, string> = {
  HIGH: 'Alto',
  MEDIUM: 'Medio',
  LOW: 'Bajo',
  Todos: 'Todos',
  critical: 'Critico',
  high: 'Alto',
  medium: 'Medio',
  low: 'Bajo',
  todos: 'Todos',
};

const STATUS_LABELS: Record<string, string> = {
  todos: 'Todos',
  pendiente: 'Pendiente',
  enviado: 'Enviado',
  fallido: 'Fallido',
  leido: 'Leido',
  nueva: 'Nueva',
  en_revision: 'En revision',
  resuelta: 'Resuelta',
  cerrada: 'Cerrada',
  descartada: 'Descartada',
  exitosa: 'Exitosa',
  fallida: 'Fallida',
  en_proceso: 'En proceso',
  automatica: 'Automatica',
  manual: 'Manual',
};

const CHANNEL_LABELS: Record<string, string> = {
  whatsapp: 'WhatsApp',
  email: 'Correo',
  both: 'Ambos',
};

const FREQUENCY_LABELS: Record<string, string> = {
  diaria: 'Diaria',
  semanal: 'Semanal',
  personalizada: 'Personalizada',
  inmediata: 'Inmediata',
  por_lote: 'Por lote',
};

export function labelRiskLevel(value: string): string {
  return RISK_LEVEL_LABELS[value] ?? value;
}

export function labelStatus(value: string): string {
  return STATUS_LABELS[value] ?? value.replaceAll('_', ' ');
}

export function labelChannel(value: string): string {
  return CHANNEL_LABELS[value] ?? value;
}

export function labelFrequency(value: string): string {
  return FREQUENCY_LABELS[value] ?? value.replaceAll('_', ' ');
}

export function labelAlertModule(value: keyof typeof MODULE_LABELS | string): string {
  return MODULE_LABELS[value as keyof typeof MODULE_LABELS] ?? value;
}

export function labelYesNo(value: boolean): string {
  return value ? 'Si' : 'No';
}

export function labelAvailability(ready: boolean): string {
  return ready ? 'Listo' : 'Incompleto';
}
