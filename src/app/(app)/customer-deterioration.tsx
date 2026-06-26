import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Badge, Card, CardTitle, DataTable, EmptyState, FilterPill, LoadingCard, PageHeader, PageScroll, StatCard } from '@/components/app/ui';
import { analyticsApi } from '@/api/analytics/client';
import {
  buildAnalyticsCacheKey,
  getAnalyticsCache,
  setAnalyticsCache,
} from '@/lib/analytics-session-cache';
import { useSession } from '@/providers/session-provider';
import { CustomerDeteriorationResponse } from '@/types/contracts';

const CACHE_ENDPOINT = 'customer-deterioration';

export default function CustomerDeteriorationScreen() {
  const { accessToken } = useSession();
  const [status, setStatus] = useState('Todos');
  const cacheKey = buildAnalyticsCacheKey(CACHE_ENDPOINT, { status });
  const cached = getAnalyticsCache<CustomerDeteriorationResponse>(cacheKey);
  const [response, setResponse] = useState<CustomerDeteriorationResponse | null>(cached ?? null);
  const [loading, setLoading] = useState(!cached);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      if (!accessToken) {
        return;
      }

      const hit = getAnalyticsCache<CustomerDeteriorationResponse>(cacheKey);
      if (hit) {
        setResponse(hit);
      }
      if (!hit) {
        setLoading(true);
      }

      try {
        const next = await analyticsApi.customerDeterioration(accessToken, { status });
        setResponse(next.data);
        setAnalyticsCache(cacheKey, next.data);
        setError(null);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : 'No se pudo cargar el análisis de clientes');
      } finally {
        setLoading(false);
      }
    }

    void load();
  }, [accessToken, status, cacheKey]);

  if (loading) {
    return (
      <PageScroll>
        <LoadingCard label="Cargando deterioro de clientes..." />
      </PageScroll>
    );
  }

  if (error || !response) {
    return (
      <PageScroll>
        <EmptyState title="Análisis de clientes no disponible" description={error ?? 'Sin respuesta del servidor'} />
      </PageScroll>
    );
  }

  return (
    <PageScroll>
      <PageHeader
        eyebrow="Módulo 4"
        title="Deterioro del cliente"
        description="Señales agrupadas por cliente a partir del dataset consolidado de pedidos."
      />

      <View style={{ flexDirection: 'row', gap: 16, flexWrap: 'wrap' }}>
        <StatCard label="Clientes" value={response.summary.total.toString()} accent="#2563eb" detail="Base" />
        <StatCard label="En deterioro" value={response.summary.enDeterioro.toString()} accent="#dc2626" detail="Crítico" />
        <StatCard label="En riesgo" value={response.summary.enRiesgo.toString()} accent="#f59e0b" detail="Vigilar" />
        <StatCard label="Estables" value={response.summary.estable.toString()} accent="#16a34a" detail="Saludable" />
      </View>

      <View style={{ flexDirection: 'row', gap: 16, flexWrap: 'wrap' }}>
        <Card style={[styles.distributionCard, { flex: 1.2, minWidth: 320 }]}>
          <CardTitle>Distribución por estado</CardTitle>
          <Text style={styles.cardText}>Segmentos de clientes según retrasos acumulados y frecuencia de compra.</Text>
          {response.chartData.map((item) => {
            const total = Math.max(response.summary.total, 1);
            const percentage = (item.value / total) * 100;
            const color =
              item.name === 'En Deterioro'
                ? '#ef4444'
                : item.name === 'En Riesgo'
                  ? '#f59e0b'
                  : '#10b981';

            return (
              <View key={item.name} style={styles.statusBlock}>
                <View style={styles.statusRow}>
                  <Text style={styles.statusLabel}>{item.name}</Text>
                  <Text style={styles.statusValue}>{percentage.toFixed(1)}%</Text>
                </View>
                <View style={styles.statusTrack}>
                  <View style={[styles.statusFill, { width: `${percentage}%`, backgroundColor: color }]} />
                </View>
              </View>
            );
          })}
        </Card>

        <Card style={{ flex: 1, minWidth: 280 }}>
          <CardTitle>Clientes prioritarios</CardTitle>
          {response.rows.slice(0, 6).map((row) => (
            <View key={row.customerId} style={styles.priorityRow}>
              <View style={styles.priorityCopy}>
                <Text style={styles.priorityId}>{row.customerId}</Text>
                <Text style={styles.prioritySubcopy}>
                  {row.accumulatedDelays} retrasos · {row.totalOrders} pedidos
                </Text>
              </View>
              <Badge
                label={row.status}
                tone={
                  row.status === 'En Deterioro'
                    ? 'red'
                    : row.status === 'En Riesgo'
                      ? 'amber'
                      : 'green'
                }
              />
            </View>
          ))}
        </Card>
      </View>

      <Card>
        <CardTitle>Filtros por estado</CardTitle>
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          {['Todos', 'En Deterioro', 'En Riesgo', 'Estable'].map((item) => (
            <FilterPill key={item} label={item} active={status === item} onPress={() => setStatus(item)} />
          ))}
        </View>
      </Card>

      <Card>
        <CardTitle>Clientes</CardTitle>
        <DataTable
          columns={['Cliente', 'Segmento', 'Pedidos', 'Retrasos', 'Frecuencia', 'Estado']}
          rows={response.rows.map((row) => [
            row.customerId,
            row.segment ?? '-',
            row.totalOrders.toString(),
            row.accumulatedDelays.toString(),
            row.purchaseFrequency.toString(),
            <Badge
              label={row.status}
              tone={
                row.status === 'En Deterioro'
                  ? 'red'
                  : row.status === 'En Riesgo'
                    ? 'amber'
                    : 'green'
              }
            />,
          ])}
          rowBackgrounds={response.rows.map((row) =>
            row.status === 'En Deterioro'
              ? '#fef2f2'
              : row.status === 'En Riesgo'
                ? '#fffbeb'
                : undefined,
          )}
        />
      </Card>
    </PageScroll>
  );
}

const styles = StyleSheet.create({
  distributionCard: {
    gap: 14,
  },
  cardText: {
    color: '#64748b',
    lineHeight: 20,
  },
  statusBlock: {
    gap: 8,
    marginTop: 4,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusLabel: {
    color: '#0f172a',
    fontWeight: '700',
  },
  statusValue: {
    color: '#334155',
    fontWeight: '700',
  },
  statusTrack: {
    height: 12,
    borderRadius: 999,
    backgroundColor: '#e2e8f0',
    overflow: 'hidden',
  },
  statusFill: {
    height: 12,
    borderRadius: 999,
  },
  priorityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  priorityCopy: {
    flex: 1,
    gap: 2,
  },
  priorityId: {
    color: '#0f172a',
    fontWeight: '800',
  },
  prioritySubcopy: {
    color: '#64748b',
    fontSize: 12,
  },
});
