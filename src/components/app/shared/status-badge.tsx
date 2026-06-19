import { Badge } from '@/components/app/ui';
import { AlertStatus, AutomationStatus } from '@/types/contracts';

export function StatusBadge({ status }: { status: AlertStatus | AutomationStatus }) {
  const tone =
    status === 'enviado' || status === 'leido' || status === 'exitosa'
      ? 'green'
      : status === 'fallido' || status === 'fallida'
        ? 'red'
        : status === 'pendiente'
          ? 'amber'
          : 'blue';

  return <Badge label={status.replace('_', ' ')} tone={tone} />;
}
