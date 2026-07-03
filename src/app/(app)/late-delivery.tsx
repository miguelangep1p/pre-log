import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { analyticsApi } from '@/api/analytics/client';
import { Badge, Card, CardTitle, DataTable, EmptyState, FilterPill, InlineInput, LoadingCard, PageHeader, PageScroll, StatCard } from '@/components/app/ui';
import { buildAnalyticsCacheKey, getAnalyticsCache, setAnalyticsCache } from '@/lib/analytics-session-cache';
import { labelAvailability, labelRiskLevel } from '@/lib/ui-labels';
import { useSession } from '@/providers/session-provider';
import { LateDeliveryResponse } from '@/types/contracts';

const CACHE_ENDPOINT = 'late-delivery';
const SEARCH_DEBOUNCE_MS = 300;
const AUTO_REFRESH_MS = 15000;

export default function LateDeliveryScreen() {
  const { accessToken } = useSession();
  const [risk, setRisk] = useState('Todos');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const cacheKey = buildAnalyticsCacheKey(CACHE_ENDPOINT, { risk, search: debouncedSearch });
  const cached = getAnalyticsCache<LateDeliveryResponse>(cacheKey);
  const [response, setResponse] = useState<LateDeliveryResponse | null>(cached ?? null);
  const [loading, setLoading] = useState(!cached);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchInput), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    async function load() {
      if (!accessToken) {
        return;
      }

      const hit = getAnalyticsCache<LateDeliveryResponse>(cacheKey);
      if (hit) {
        setResponse(hit);
      }
      if (!hit) {
        setLoading(true);
      }

      try {
        const next = await analyticsApi.lateDelivery(accessToken, {
          risk,
          search: debouncedSearch,
        });
        setResponse(next.data);
        setAnalyticsCache(cacheKey, next.data);
        setError(null);
      } catch (loadError) {
        if (!response) {
          setError(loadError instanceof Error ? loadError.message : 'No se pudo cargar el analisis de entrega tardia');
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
  }, [accessToken, risk, debouncedSearch, cacheKey]);

  if (loading) {
    return (
      <PageScroll>
        <LoadingCard label="Cargando riesgo de entrega..." />
      </PageScroll>
    );
  }

  if (error || !response) {
    return (
      <PageScroll>
        <EmptyState title="Entrega tardia no disponible" description={error ?? 'Sin respuesta del servidor'} />
      </PageScroll>
    );
  }

  return (
    <PageScroll>
      <PageHeader
        eyebrow="Modulo 2"
        title="Riesgo de entrega tardia"
        description="Clasificacion de riesgo por pedido segun el dataset consolidado."
      />

      <View style={{ flexDirection: 'row', gap: 16, flexWrap: 'wrap' }}>
        <StatCard label="Pedidos" value={response.summary.total.toLocaleString()} accent="#2563eb" detail="Total" />
        <StatCard label="Riesgo alto" value={`${response.summary.highPercent}%`} accent="#dc2626" detail={`${response.summary.high} pedidos`} />
        <StatCard label="Riesgo medio" value={`${response.summary.mediumPercent}%`} accent="#f59e0b" detail={`${response.summary.medium} pedidos`} />
        <StatCard label="Riesgo bajo" value={`${response.summary.lowPercent}%`} accent="#16a34a" detail={`${response.summary.low} pedidos`} />
      </View>

      <View style={{ flexDirection: 'row', gap: 16, flexWrap: 'wrap' }}>
        <Card style={[styles.chartCard, { flex: 1.2, minWidth: 320 }]}>
          <CardTitle>Distribucion de riesgo</CardTitle>
          <Text style={styles.cardText}>Desglose operativo de pedidos por nivel de riesgo.</Text>
          <View style={styles.riskTrackShell}>
            {[
              { key: 'HIGH', value: response.summary.highPercent, color: '#ef4444' },
              { key: 'MEDIUM', value: response.summary.mediumPercent, color: '#f59e0b' },
              { key: 'LOW', value: response.summary.lowPercent, color: '#10b981' },
            ].map((item) => (
              <View key={item.key} style={styles.riskBarBlock}>
                <View style={styles.riskBarRow}>
                  <View style={styles.riskBarLabelRow}>
                    <View style={[styles.riskDot, { backgroundColor: item.color }]} />
                    <Text style={styles.riskBarLabel}>{labelRiskLevel(item.key)}</Text>
                  </View>
                  <Text style={styles.riskBarValue}>{item.value}%</Text>
                </View>
                <View style={styles.riskBarTrack}>
                  <View
                    style={[
                      styles.riskBarFill,
                      { backgroundColor: item.color, width: `${item.value}%` },
                    ]}
                  />
                </View>
              </View>
            ))}
          </View>
        </Card>

        <Card style={{ flex: 1, minWidth: 280 }}>
          <CardTitle>Disponibilidad regional</CardTitle>
          {response.filters.regions.slice(0, 6).map((region) => {
            const count = response.rows.filter((row) => row.region === region).length;
            return (
              <View key={region} style={styles.metricRow}>
                <Text style={styles.metricLabel}>{region}</Text>
                <Text style={styles.metricValue}>{count}</Text>
              </View>
            );
          })}
        </Card>
      </View>

      <Card>
        <CardTitle>Filtros</CardTitle>
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          {(['Todos', 'HIGH', 'MEDIUM', 'LOW'] as const).map((item) => (
            <FilterPill key={item} label={labelRiskLevel(item)} active={risk === item} onPress={() => setRisk(item)} />
          ))}
        </View>
        <InlineInput value={searchInput} onChangeText={setSearchInput} placeholder="Buscar pedido" width={240} />
      </Card>

      <Card>
        <CardTitle>Pedidos</CardTitle>
        <DataTable
          columns={['Pedido', 'Region', 'Envio', 'Dif.', 'Riesgo', 'Completitud', 'Modulo listo']}
          rows={response.rows.map((row) => [
            row.orderId,
            row.region ?? '-',
            row.shippingMode ?? '-',
            row.difference.toString(),
            <Badge
              label={labelRiskLevel(row.riskLevel)}
              tone={row.riskLevel === 'HIGH' ? 'red' : row.riskLevel === 'MEDIUM' ? 'amber' : 'green'}
            />,
            `${row.completeness}%`,
            <Badge
              label={labelAvailability(row.availability.lateDelivery)}
              tone={row.availability.lateDelivery ? 'blue' : 'slate'}
            />,
          ])}
          rowBackgrounds={response.rows.map((row) =>
            row.riskLevel === 'HIGH' ? '#fef2f2' : row.riskLevel === 'MEDIUM' ? '#fffbeb' : '#f0fdf4',
          )}
        />
      </Card>
    </PageScroll>
  );
}

const styles = StyleSheet.create({
  chartCard: {
    gap: 14,
  },
  cardText: {
    color: '#64748b',
    lineHeight: 20,
  },
  riskTrackShell: {
    gap: 14,
    marginTop: 8,
  },
  riskBarBlock: {
    gap: 8,
  },
  riskBarRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  riskBarLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  riskDot: {
    width: 10,
    height: 10,
    borderRadius: 999,
  },
  riskBarLabel: {
    color: '#0f172a',
    fontWeight: '700',
  },
  riskBarValue: {
    color: '#334155',
    fontWeight: '700',
  },
  riskBarTrack: {
    height: 12,
    backgroundColor: '#e2e8f0',
    borderRadius: 999,
    overflow: 'hidden',
  },
  riskBarFill: {
    height: 12,
    borderRadius: 999,
  },
  metricRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  metricLabel: {
    color: '#475569',
  },
  metricValue: {
    color: '#0f172a',
    fontWeight: '800',
  },
});
