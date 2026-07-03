import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { analyticsApi } from '@/api/analytics/client';
import { Badge, Card, CardTitle, DataTable, EmptyState, FilterPill, LoadingCard, PageHeader, PageScroll, StatCard } from '@/components/app/ui';
import { buildAnalyticsCacheKey, getAnalyticsCache, setAnalyticsCache } from '@/lib/analytics-session-cache';
import { labelRiskLevel, labelYesNo } from '@/lib/ui-labels';
import { useSession } from '@/providers/session-provider';
import { FinancialImpactResponse } from '@/types/contracts';

const CACHE_ENDPOINT = 'financial-impact';
const AUTO_REFRESH_MS = 15000;
const MAX_SPECTRUM_POINTS = 8;
const IMPACT_WEIGHT: Record<FinancialImpactResponse['chartData'][number]['impact'], number> = {
  Alto: 3,
  Medio: 2,
  Bajo: 1,
};

export default function FinancialImpactScreen() {
  const { accessToken } = useSession();
  const [impact, setImpact] = useState('Todos');
  const cacheKey = buildAnalyticsCacheKey(CACHE_ENDPOINT, { impact });
  const cached = getAnalyticsCache<FinancialImpactResponse>(cacheKey);
  const [response, setResponse] = useState<FinancialImpactResponse | null>(cached ?? null);
  const [loading, setLoading] = useState(!cached);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      if (!accessToken) {
        return;
      }

      const hit = getAnalyticsCache<FinancialImpactResponse>(cacheKey);
      if (hit) {
        setResponse(hit);
      }
      if (!hit) {
        setLoading(true);
      }

      try {
        const next = await analyticsApi.financialImpact(accessToken, { impact });
        setResponse(next.data);
        setAnalyticsCache(cacheKey, next.data);
        setError(null);
      } catch (loadError) {
        if (!response) {
          setError(loadError instanceof Error ? loadError.message : 'No se pudo cargar el analisis financiero');
        }
      } finally {
        setLoading(false);
      }
    }

    void load();
    const timer = setInterval(() => {
      void load();
    }, AUTO_REFRESH_MS);

    return () => clearInterval(timer);
  }, [accessToken, impact, cacheKey]);

  if (loading) {
    return (
      <PageScroll>
        <LoadingCard label="Cargando impacto financiero..." />
      </PageScroll>
    );
  }

  if (error || !response) {
    return (
      <PageScroll>
        <EmptyState title="Impacto financiero no disponible" description={error ?? 'Sin respuesta del servidor'} />
      </PageScroll>
    );
  }

  const spectrumPoints = [...response.chartData]
    .sort((left, right) => {
      const impactDelta = IMPACT_WEIGHT[right.impact] - IMPACT_WEIGHT[left.impact];
      if (impactDelta !== 0) {
        return impactDelta;
      }
      return right.x - left.x;
    })
    .slice(0, MAX_SPECTRUM_POINTS);
  const maxLoss = Math.max(...spectrumPoints.map((point) => point.x), 1);

  return (
    <PageScroll>
      <PageHeader
        eyebrow="Modulo 3"
        title="Impacto financiero"
        description="Perdida potencial y rentabilidad calculadas sobre el dataset consolidado."
      />

      <View style={{ flexDirection: 'row', gap: 16, flexWrap: 'wrap' }}>
        <StatCard
          label="Perdida potencial"
          value={`$${response.summary.totalLoss.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
          accent="#dc2626"
          detail="Exposicion"
        />
        <StatCard label="Pedidos criticos" value={response.summary.critical.toString()} accent="#7c2d12" detail="Alto + Alto impacto" />
        <StatCard label="Ratio promedio" value={`${(response.summary.avgRatio * 100).toFixed(2)}%`} accent="#2563eb" detail="Rentabilidad" />
      </View>

      <View style={{ flexDirection: 'row', gap: 16, flexWrap: 'wrap' }}>
        <Card style={[styles.heroPanel, { flex: 1.2, minWidth: 320 }]}>
          <CardTitle>Espectro de impacto</CardTitle>
          <Text style={styles.cardText}>
            Ranking de pedidos por perdida potencial estimada. La barra marca exposicion y el color resume el impacto SILOC.
          </Text>
          <View style={styles.impactRanking}>
            {spectrumPoints.map((point, index) => {
              const width = Math.max((point.x / maxLoss) * 100, 4);

              return (
                <View key={`${point.orderId}-${index}`} style={styles.impactRow}>
                  <View style={styles.impactRowHeader}>
                    <View style={styles.impactOrderGroup}>
                      <View style={[styles.rankBadge, { backgroundColor: getImpactColor(point.impact) }]}>
                        <Text style={styles.rankBadgeText}>{index + 1}</Text>
                      </View>
                      <View style={styles.impactOrderCopy}>
                        <Text style={styles.impactOrderId}>{point.orderId}</Text>
                        <Text style={styles.impactMeta}>
                          Ratio rentabilidad {(point.y * 100).toFixed(1)}%
                        </Text>
                      </View>
                    </View>
                    <View style={styles.impactValueGroup}>
                      <Text style={styles.impactLoss}>${point.x.toFixed(2)}</Text>
                      <Badge
                        label={point.impact}
                        tone={point.impact === 'Alto' ? 'purple' : point.impact === 'Medio' ? 'blue' : 'slate'}
                      />
                    </View>
                  </View>
                  <View style={styles.impactTrack}>
                    <View
                      style={[
                        styles.impactFill,
                        {
                          width: `${width}%`,
                          backgroundColor: getImpactColor(point.impact),
                        },
                      ]}
                    />
                  </View>
                </View>
              );
            })}
          </View>
          <View style={styles.legendRow}>
            {(['Alto', 'Medio', 'Bajo'] as const).map((item) => (
              <Pressable
                key={item}
                accessibilityRole="button"
                onPress={() => setImpact(impact === item ? 'Todos' : item)}
                style={[styles.legendButton, impact === item && styles.legendButtonActive]}
              >
                <Badge
                  label={`${item} Impacto`}
                  tone={item === 'Alto' ? 'purple' : item === 'Medio' ? 'blue' : 'slate'}
                />
              </Pressable>
            ))}
          </View>
        </Card>

        <Card style={{ flex: 1, minWidth: 280 }}>
          <CardTitle>Cola critica</CardTitle>
          {response.rows.slice(0, 6).map((row) => (
            <View key={row.orderId} style={styles.queueRow}>
              <View style={styles.queueCopy}>
                <Text style={styles.queueId}>{row.orderId}</Text>
                <Text style={styles.queueSubcopy}>{(row.profitabilityRatio * 100).toFixed(1)}% rentabilidad</Text>
              </View>
              {row.critical ? (
                <Badge label="CRITICO" tone="red" />
              ) : (
                <Badge label={row.impact} tone={row.impact === 'Alto' ? 'purple' : row.impact === 'Medio' ? 'blue' : 'slate'} />
              )}
            </View>
          ))}
        </Card>
      </View>

      <Card>
        <CardTitle>Filtros de impacto</CardTitle>
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          {['Todos', 'Alto', 'Medio', 'Bajo'].map((item) => (
            <FilterPill key={item} label={item} active={impact === item} onPress={() => setImpact(item)} />
          ))}
        </View>
      </Card>

      <Card>
        <CardTitle>Pedidos</CardTitle>
        <DataTable
          columns={['Pedido', 'Impacto', 'Riesgo', 'Perdida potencial', 'Critico', 'Completitud']}
          rows={response.rows.map((row) => [
            row.orderId,
            <Badge
              label={row.impact}
              tone={row.impact === 'Alto' ? 'purple' : row.impact === 'Medio' ? 'blue' : 'slate'}
            />,
            <Badge
              label={labelRiskLevel(row.riskLevel)}
              tone={row.riskLevel === 'HIGH' ? 'red' : row.riskLevel === 'MEDIUM' ? 'amber' : 'green'}
            />,
            `$${row.potentialLoss.toFixed(2)}`,
            row.critical ? <Badge label="CRITICO" tone="red" /> : <Badge label={labelYesNo(false)} tone="slate" />,
            `${row.completeness}%`,
          ])}
          rowBackgrounds={response.rows.map((row) => (row.critical ? '#fef2f2' : undefined))}
        />
      </Card>
    </PageScroll>
  );
}

function getImpactColor(impact: FinancialImpactResponse['chartData'][number]['impact']) {
  if (impact === 'Alto') {
    return '#9333ea';
  }
  if (impact === 'Medio') {
    return '#3b82f6';
  }
  return '#64748b';
}

const styles = StyleSheet.create({
  heroPanel: {
    gap: 14,
  },
  cardText: {
    color: '#64748b',
    lineHeight: 20,
  },
  impactRanking: {
    gap: 12,
  },
  impactRow: {
    gap: 8,
    paddingVertical: 4,
  },
  impactRowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    flexWrap: 'wrap',
  },
  impactOrderGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    minWidth: 220,
  },
  rankBadge: {
    width: 30,
    height: 30,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankBadgeText: {
    color: '#ffffff',
    fontWeight: '800',
    fontSize: 12,
  },
  impactOrderCopy: {
    gap: 2,
  },
  impactOrderId: {
    color: '#0f172a',
    fontWeight: '800',
  },
  impactMeta: {
    color: '#64748b',
    fontSize: 12,
    fontWeight: '600',
  },
  impactValueGroup: {
    alignItems: 'flex-end',
    gap: 6,
  },
  impactLoss: {
    color: '#0f172a',
    fontWeight: '800',
  },
  impactTrack: {
    height: 12,
    borderRadius: 999,
    backgroundColor: '#e2e8f0',
    overflow: 'hidden',
  },
  impactFill: {
    height: 12,
    borderRadius: 999,
  },
  legendRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  legendButton: {
    borderRadius: 999,
    opacity: 0.72,
  },
  legendButtonActive: {
    opacity: 1,
    transform: [{ scale: 1.03 }],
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
