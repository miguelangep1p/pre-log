import { StyleSheet, Text, View } from 'react-native';

import { Badge, Card, CardTitle, EmptyState } from '@/components/app/ui';
import { labelAvailability, labelRiskLevel } from '@/lib/ui-labels';
import { LateDeliveryResponse } from '@/types/contracts';

type LateDeliveryRow = LateDeliveryResponse['rows'][number];

const RISK_WEIGHT: Record<LateDeliveryRow['riskLevel'], number> = {
  HIGH: 3,
  MEDIUM: 2,
  LOW: 1,
};

export function PredictivePrioritizationCard({ items }: { items: LateDeliveryRow[] }) {
  const sorted = [...items]
    .sort((a, b) => {
      const riskDelta = RISK_WEIGHT[b.riskLevel] - RISK_WEIGHT[a.riskLevel];
      if (riskDelta !== 0) {
        return riskDelta;
      }
      return b.difference - a.difference;
    })
    .slice(0, 6);

  return (
    <Card style={{ flex: 1, minWidth: 320 }}>
      <CardTitle>Priorización de entrega</CardTitle>
      {sorted.length === 0 ? (
        <EmptyState title="Sin pedidos priorizados" description="Carga un dataset para generar priorización." />
      ) : (
        sorted.map((item, index) => (
          <View key={`${item.orderId}-${index}`} style={styles.row}>
            <View style={styles.rank}>
              <Text style={styles.rankText}>{index + 1}</Text>
            </View>
            <View style={styles.copy}>
              <Text style={styles.title}>{item.orderId}</Text>
              <Text style={styles.meta}>
                {item.region ?? 'Sin región'} · {item.shippingMode ?? 'Sin envío'}
              </Text>
              <Text style={styles.recommendation}>
                Diferencia logística: {item.difference} día(s) · {labelAvailability(item.availability.lateDelivery)}
              </Text>
            </View>
            <View style={styles.side}>
              <Badge
                label={labelRiskLevel(item.riskLevel)}
                tone={
                  item.riskLevel === 'HIGH'
                    ? 'red'
                    : item.riskLevel === 'MEDIUM'
                      ? 'amber'
                      : 'green'
                }
              />
              <Text style={styles.completeness}>{item.completeness}% completo</Text>
            </View>
          </View>
        ))
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  rank: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#0f172a',
    justifyContent: 'center',
    alignItems: 'center',
  },
  rankText: {
    color: '#ffffff',
    fontWeight: '800',
  },
  copy: {
    flex: 1,
    minWidth: 180,
    gap: 3,
  },
  title: {
    color: '#0f172a',
    fontWeight: '800',
  },
  meta: {
    color: '#475569',
    fontSize: 12,
    fontWeight: '700',
  },
  recommendation: {
    color: '#64748b',
    fontSize: 12,
    lineHeight: 17,
  },
  side: {
    gap: 8,
    minWidth: 120,
    alignItems: 'flex-end',
  },
  completeness: {
    color: '#475569',
    fontSize: 12,
    fontWeight: '700',
  },
});
