export const EMAIL_TEMPLATE_VARIABLES = [
  "{{codigo_alerta}}",
  "{{tipo_alerta}}",
  "{{modulo}}",
  "{{cliente}}",
  "{{pedido}}",
  "{{nivel_riesgo}}",
  "{{probabilidad}}",
  "{{modelo}}",
  "{{estado_envio}}",
  "{{estado_operacion}}",
  "{{fecha_estimada}}",
  "{{dias_retraso}}",
  "{{factor_principal}}",
  "{{recomendacion}}",
] as const;

export const EMAIL_PREVIEW_VALUES: Record<string, string> = {
  "{{codigo_alerta}}": "M2-003",
  "{{tipo_alerta}}": "Riesgo de entrega tardia",
  "{{modulo}}": "Riesgo de entrega",
  "{{cliente}}": "19468",
  "{{pedido}}": "ORD-9842",
  "{{nivel_riesgo}}": "critical",
  "{{probabilidad}}": "91",
  "{{modelo}}": "late-delivery-rf",
  "{{estado_envio}}": "pendiente",
  "{{estado_operacion}}": "nueva",
  "{{fecha_estimada}}": "2026-06-24",
  "{{dias_retraso}}": "5",
  "{{factor_principal}}": "retraso acumulado",
  "{{recomendacion}}": "Escalar seguimiento operativo.",
};

export function renderEmailPreview(template: string): string {
  return Object.entries(EMAIL_PREVIEW_VALUES).reduce(
    (message, [variable, value]) => message.replaceAll(variable, value),
    template,
  );
}
