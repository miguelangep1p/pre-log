export const EMAIL_TEMPLATE_VARIABLES = [
  '{{tipo_alerta}}',
  '{{cliente}}',
  '{{pedido}}',
  '{{nivel_riesgo}}',
  '{{probabilidad}}',
  '{{fecha_estimada}}',
  '{{dias_retraso}}',
  '{{factor_principal}}',
  '{{recomendacion}}',
] as const;

export const EMAIL_PREVIEW_VALUES: Record<string, string> = {
  '{{tipo_alerta}}': 'Riesgo de entrega tardia',
  '{{cliente}}': 'Cliente Norte',
  '{{pedido}}': 'ORD-9842',
  '{{nivel_riesgo}}': 'critical',
  '{{probabilidad}}': '91',
  '{{fecha_estimada}}': '2026-06-24',
  '{{dias_retraso}}': '5',
  '{{factor_principal}}': 'retraso acumulado',
  '{{recomendacion}}': 'Escalar seguimiento operativo.',
};

export function renderEmailPreview(template: string): string {
  return Object.entries(EMAIL_PREVIEW_VALUES).reduce(
    (message, [variable, value]) => message.replaceAll(variable, value),
    template,
  );
}
