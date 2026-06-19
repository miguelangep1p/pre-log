import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Badge, Card, CardTitle, DataTable, EmptyState, FilterPill, LoadingCard, PageHeader, PageScroll, StatCard } from '@/components/app/ui';
import { analyticsApi } from '@/api/analytics/client';
import { useSession } from '@/providers/session-provider';
import { FinancialImpactResponse } from '@/types/contracts';

export default function FinancialImpactScreen() {
  const { accessToken } = useSession();
  const [response, setResponse] = useState<FinancialImpactResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [impact, setImpact] = useState('Todos');

  useEffect(() => {
    async function load() {
      if (!accessToken) {
        return;
      }

      setLoading(true);
      try {
        const next = await analyticsApi.financialImpact(accessToken, { impact });
        setResponse(next.data);
        setError(null);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : 'Failed to load financial analytics');
      } finally {
        setLoading(false);
      }
    }

    void load();
  }, [accessToken, impact]);

  if (loading) {
    return (
      <PageScroll>
        <LoadingCard label="Loading financial analytics..." />
      </PageScroll>
    );
  }

  if (error || !response) {
    return (
      <PageScroll>
        <EmptyState title="Financial impact unavailable" description={error ?? 'No response'} />
      </PageScroll>
    );
  }

  return (
    <PageScroll>
      <PageHeader
        eyebrow="Módulo 3"
        title="Financial Impact"
        description="Potential loss and profitability scoring computed by backend rules."
      />

      <View style={{ flexDirection: 'row', gap: 16, flexWrap: 'wrap' }}>
        <StatCard
          label="Potential Loss"
          value={`$${response.summary.totalLoss.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
          accent="#dc2626"
          detail="Exposure"
        />
        <StatCard label="Critical Orders" value={response.summary.critical.toString()} accent="#7c2d12" detail="High + Alto" />
        <StatCard label="Avg. Ratio" value={`${(response.summary.avgRatio * 100).toFixed(2)}%`} accent="#2563eb" detail="Profitability" />
      </View>

      <View style={{ flexDirection: 'row', gap: 16, flexWrap: 'wrap' }}>
        <Card style={[styles.heroPanel, { flex: 1.2, minWidth: 320 }]}>
          <CardTitle>Impact Spectrum</CardTitle>
          <Text style={styles.cardText}>
            Backend-calculated potential loss versus profitability ratio. Colors mirror SILOC impact tiers.
          </Text>
          <View style={styles.scatterFrame}>
            {response.chartData.slice(0, 24).map((point, index) => (
              <View
                key={`${point.orderId}-${index}`}
                style={[
                  styles.scatterPoint,
                  {
                    left: `${8 + ((point.x / Math.max(...response.chartData.map((item) => item.x), 1)) * 84)}%`,
                    bottom: `${8 + ((point.y / Math.max(...response.chartData.map((item) => item.y), 0.01)) * 74)}%`,
                    backgroundColor:
                      point.impact === 'Alto'
                        ? '#9333ea'
                        : point.impact === 'Medio'
                          ? '#3b82f6'
                          : '#64748b',
                  },
                ]}
              />
            ))}
            <View style={styles.scatterAxisX} />
            <View style={styles.scatterAxisY} />
          </View>
          <View style={styles.legendRow}>
            <Badge label="Alto Impacto" tone="purple" />
            <Badge label="Medio Impacto" tone="blue" />
            <Badge label="Bajo Impacto" tone="slate" />
          </View>
        </Card>

        <Card style={{ flex: 1, minWidth: 280 }}>
          <CardTitle>Critical Queue</CardTitle>
          {response.rows.slice(0, 6).map((row) => (
            <View key={row.orderId} style={styles.queueRow}>
              <View style={styles.queueCopy}>
                <Text style={styles.queueId}>{row.orderId}</Text>
                <Text style={styles.queueSubcopy}>
                  {(row.profitabilityRatio * 100).toFixed(1)}% profitability
                </Text>
              </View>
              {row.critical ? (
                <Badge label="CRITICAL" tone="red" />
              ) : (
                <Badge label={row.impact} tone={row.impact === 'Alto' ? 'purple' : row.impact === 'Medio' ? 'blue' : 'slate'} />
              )}
            </View>
          ))}
        </Card>
      </View>

      <Card>
        <CardTitle>Impact Filters</CardTitle>
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          {['Todos', 'Alto', 'Medio', 'Bajo'].map((item) => (
            <FilterPill key={item} label={item} active={impact === item} onPress={() => setImpact(item)} />
          ))}
        </View>
      </Card>

      <Card>
        <CardTitle>Orders</CardTitle>
        <DataTable
          columns={['Order', 'Impact', 'Risk', 'Potential Loss', 'Critical', 'Completeness']}
          rows={response.rows.map((row) => [
            row.orderId,
            <Badge
              label={row.impact}
              tone={row.impact === 'Alto' ? 'purple' : row.impact === 'Medio' ? 'blue' : 'slate'}
            />,
            <Badge
              label={row.riskLevel}
              tone={
                row.riskLevel === 'HIGH'
                  ? 'red'
                  : row.riskLevel === 'MEDIUM'
                    ? 'amber'
                    : 'green'
              }
            />,
            `$${row.potentialLoss.toFixed(2)}`,
            row.critical ? <Badge label="CRITICAL" tone="red" /> : <Badge label="No" tone="slate" />,
            `${row.completeness}%`,
          ])}
          rowBackgrounds={response.rows.map((row) => (row.critical ? '#fef2f2' : undefined))}
        />
      </Card>
    </PageScroll>
  );
}

const styles = StyleSheet.create({
  heroPanel: {
    gap: 14,
  },
  cardText: {
    color: '#64748b',
    lineHeight: 20,
  },
  scatterFrame: {
    height: 280,
    borderRadius: 18,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    overflow: 'hidden',
    position: 'relative',
  },
  scatterPoint: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: 999,
    marginLeft: -6,
    marginBottom: -6,
    shadowColor: '#0f172a',
    shadowOpacity: 0.18,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  scatterAxisX: {
    position: 'absolute',
    left: 24,
    right: 18,
    bottom: 24,
    height: 2,
    backgroundColor: '#cbd5e1',
  },
  scatterAxisY: {
    position: 'absolute',
    left: 24,
    top: 18,
    bottom: 24,
    width: 2,
    backgroundColor: '#cbd5e1',
  },
  legendRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  queueRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  queueCopy: {
    flex: 1,
    gap: 2,
  },
  queueId: {
    color: '#0f172a',
    fontWeight: '800',
  },
  queueSubcopy: {
    color: '#64748b',
    fontSize: 12,
  },
});
