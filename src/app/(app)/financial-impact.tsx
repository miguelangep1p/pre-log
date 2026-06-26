import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Badge, Card, CardTitle, DataTable, EmptyState, FilterPill, LoadingCard, PageHeader, PageScroll, StatCard } from '@/components/app/ui';
<<<<<<< HEAD
import { api } from '@/lib/api';
=======
import { analyticsApi } from '@/api/analytics/client';
import {
  buildAnalyticsCacheKey,
  getAnalyticsCache,
  setAnalyticsCache,
} from '@/lib/analytics-session-cache';
import { labelRiskLevel, labelYesNo } from '@/lib/ui-labels';
>>>>>>> 1962fcc1ce574d202e802c0fb17b0b4cff780720
import { useSession } from '@/providers/session-provider';
import { FinancialImpactResponse } from '@/types/contracts';

const CACHE_ENDPOINT = 'financial-impact';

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
<<<<<<< HEAD
        const next = await api.financialImpact(accessToken, { impact });
        setResponse(next);
=======
        const next = await analyticsApi.financialImpact(accessToken, { impact });
        setResponse(next.data);
        setAnalyticsCache(cacheKey, next.data);
>>>>>>> 1962fcc1ce574d202e802c0fb17b0b4cff780720
        setError(null);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : 'No se pudo cargar el análisis financiero');
      } finally {
        setLoading(false);
      }
    }

    void load();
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

  return (
    <PageScroll>
      <PageHeader
        eyebrow="Módulo 3"
        title="Impacto financiero"
        description="Pérdida potencial y rentabilidad calculadas sobre el dataset consolidado."
      />

      <View style={{ flexDirection: 'row', gap: 16, flexWrap: 'wrap' }}>
        <StatCard
          label="Pérdida potencial"
          value={`$${response.summary.totalLoss.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
          accent="#dc2626"
          detail="Exposición"
        />
        <StatCard label="Pedidos críticos" value={response.summary.critical.toString()} accent="#7c2d12" detail="Alto + Alto impacto" />
        <StatCard label="Ratio promedio" value={`${(response.summary.avgRatio * 100).toFixed(2)}%`} accent="#2563eb" detail="Rentabilidad" />
      </View>

      <View style={{ flexDirection: 'row', gap: 16, flexWrap: 'wrap' }}>
        <Card style={[styles.heroPanel, { flex: 1.2, minWidth: 320 }]}>
          <CardTitle>Espectro de impacto</CardTitle>
          <Text style={styles.cardText}>
            Pérdida potencial frente a ratio de rentabilidad. Los colores reflejan los niveles de impacto SILOC.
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
          <CardTitle>Cola crítica</CardTitle>
          {response.rows.slice(0, 6).map((row) => (
            <View key={row.orderId} style={styles.queueRow}>
              <View style={styles.queueCopy}>
                <Text style={styles.queueId}>{row.orderId}</Text>
                <Text style={styles.queueSubcopy}>
                  {(row.profitabilityRatio * 100).toFixed(1)}% rentabilidad
                </Text>
              </View>
              {row.critical ? (
                <Badge label="CRÍTICO" tone="red" />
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
          columns={['Pedido', 'Impacto', 'Riesgo', 'Pérdida potencial', 'Crítico', 'Completitud']}
          rows={response.rows.map((row) => [
            row.orderId,
            <Badge
              label={row.impact}
              tone={row.impact === 'Alto' ? 'purple' : row.impact === 'Medio' ? 'blue' : 'slate'}
            />,
            <Badge
              label={labelRiskLevel(row.riskLevel)}
              tone={
                row.riskLevel === 'HIGH'
                  ? 'red'
                  : row.riskLevel === 'MEDIUM'
                    ? 'amber'
                    : 'green'
              }
            />,
            `$${row.potentialLoss.toFixed(2)}`,
            row.critical ? <Badge label="CRÍTICO" tone="red" /> : <Badge label={labelYesNo(false)} tone="slate" />,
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
