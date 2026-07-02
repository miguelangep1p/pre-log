import { Badge } from '@/components/app/ui';
import { labelStatus } from '@/lib/ui-labels';
import { AlertOperationalStatus, AlertStatus, AutomationStatus } from '@/types/contracts';

export function StatusBadge({ status }: { status: AlertStatus | AlertOperationalStatus | AutomationStatus }) {
  const tone =
    status === 'enviado' || status === 'leido' || status === 'exitosa'
      ? 'green'
      : status === 'fallido' || status === 'fallida'
        ? 'red'
        : status === 'pendiente' || status === 'en_revision'
          ? 'amber'
          : status === 'resuelta' || status === 'cerrada'
            ? 'blue'
          : 'blue';

  return <Badge label={labelStatus(status)} tone={tone} />;
}
