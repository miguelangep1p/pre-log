import { Badge } from '@/components/app/ui';
import { RiskLevel } from '@/types/contracts';

export function RiskBadge({ riskLevel }: { riskLevel: RiskLevel }) {
  const label = {
    low: 'Bajo',
    medium: 'Medio',
    high: 'Alto',
    critical: 'Critico',
  }[riskLevel];

  const tone = riskLevel === 'critical' || riskLevel === 'high' ? 'red' : riskLevel === 'medium' ? 'amber' : 'green';

  return <Badge label={label} tone={tone} />;
}
