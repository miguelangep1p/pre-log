import { StyleSheet, Text, View } from 'react-native';

import { ProbabilityBar } from '@/components/app/prediction/probability-bar';
import { RiskBadge } from '@/components/app/prediction/risk-badge';
import { Card, CardTitle, EmptyState } from '@/components/app/ui';
import { PredictionResult } from '@/types/contracts';

export function PredictivePrioritizationCard({ items }: { items: PredictionResult[] }) {
  const sorted = [...items].sort((a, b) => b.probability - a.probability).slice(0, 6);

  return (
    <Card style={{ flex: 1, minWidth: 320 }}>
      <CardTitle>Priorizacion Predictiva</CardTitle>
      {sorted.length === 0 ? (
        <EmptyState title="Sin predicciones" description="Carga un dataset para generar priorizacion." />
      ) : (
        sorted.map((item, index) => (
          <View key={item.id} style={styles.row}>
            <View style={styles.rank}>
              <Text style={styles.rankText}>{index + 1}</Text>
            </View>
            <View style={styles.copy}>
              <Text style={styles.title}>{item.orderId ?? item.clientName}</Text>
              <Text style={styles.meta}>{item.mainFactor}</Text>
              <Text style={styles.recommendation}>{item.recommendation}</Text>
            </View>
            <View style={styles.side}>
              <RiskBadge riskLevel={item.riskLevel} />
              <ProbabilityBar value={item.probability} />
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
    minWidth: 150,
  },
});
