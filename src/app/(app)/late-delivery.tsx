import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Badge, Card, CardTitle, DataTable, EmptyState, FilterPill, InlineInput, LoadingCard, PageHeader, PageScroll, StatCard } from '@/components/app/ui';
import { api } from '@/lib/api';
import { useSession } from '@/providers/session-provider';
import { LateDeliveryResponse } from '@/types/contracts';

export default function LateDeliveryScreen() {
  const { accessToken } = useSession();
  const [response, setResponse] = useState<LateDeliveryResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [risk, setRisk] = useState('Todos');
  const [search, setSearch] = useState('');

  useEffect(() => {
    async function load() {
      if (!accessToken) {
        return;
      }

      setLoading(true);
      try {
        const next = await api.lateDelivery(accessToken, {
          risk,
          search,
        });
        setResponse(next);
        setError(null);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : 'Failed to load late delivery analytics');
      } finally {
        setLoading(false);
      }
    }

    void load();
  }, [accessToken, risk, search]);

  if (loading) {
    return (
      <PageScroll>
        <LoadingCard label="Loading late delivery analytics..." />
      </PageScroll>
    );
  }

  if (error || !response) {
    return (
      <PageScroll>
        <EmptyState title="Late delivery unavailable" description={error ?? 'No response'} />
      </PageScroll>
    );
  }

  return (
    <PageScroll>
      <PageHeader
        eyebrow="Módulo 2"
        title="Late Delivery Risk"
        description="Per-order risk scoring served by the NestJS analytics module."
      />

      <View style={{ flexDirection: 'row', gap: 16, flexWrap: 'wrap' }}>
        <StatCard label="Orders" value={response.summary.total.toLocaleString()} accent="#2563eb" detail="Total" />
        <StatCard label="High Risk" value={`${response.summary.highPercent}%`} accent="#dc2626" detail={`${response.summary.high} pedidos`} />
        <StatCard label="Medium Risk" value={`${response.summary.mediumPercent}%`} accent="#f59e0b" detail={`${response.summary.medium} pedidos`} />
        <StatCard label="Low Risk" value={`${response.summary.lowPercent}%`} accent="#16a34a" detail={`${response.summary.low} pedidos`} />
      </View>

      <View style={{ flexDirection: 'row', gap: 16, flexWrap: 'wrap' }}>
        <Card style={[styles.chartCard, { flex: 1.2, minWidth: 320 }]}>
          <CardTitle>Risk Distribution</CardTitle>
          <Text style={styles.cardText}>Operational split of orders by backend risk classification.</Text>
          <View style={styles.riskTrackShell}>
            {[
              { label: 'HIGH', value: response.summary.highPercent, color: '#ef4444' },
              { label: 'MEDIUM', value: response.summary.mediumPercent, color: '#f59e0b' },
              { label: 'LOW', value: response.summary.lowPercent, color: '#10b981' },
            ].map((item) => (
              <View key={item.label} style={styles.riskBarBlock}>
                <View style={styles.riskBarRow}>
                  <View style={styles.riskBarLabelRow}>
                    <View style={[styles.riskDot, { backgroundColor: item.color }]} />
                    <Text style={styles.riskBarLabel}>{item.label}</Text>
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
          <CardTitle>Regional Availability</CardTitle>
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
        <CardTitle>Filters</CardTitle>
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          {['Todos', 'HIGH', 'MEDIUM', 'LOW'].map((item) => (
            <FilterPill key={item} label={item} active={risk === item} onPress={() => setRisk(item)} />
          ))}
        </View>
        <InlineInput value={search} onChangeText={setSearch} placeholder="Search Order Id" width={240} />
      </Card>

      <Card>
        <CardTitle>Orders</CardTitle>
        <DataTable
          columns={['Order', 'Region', 'Shipping', 'Diff', 'Risk', 'Completeness', 'Module Ready']}
          rows={response.rows.map((row) => [
            row.orderId,
            row.region ?? '-',
            row.shippingMode ?? '-',
            row.difference.toString(),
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
            `${row.completeness}%`,
            <Badge
              label={row.availability.lateDelivery ? 'Ready' : 'Missing'}
              tone={row.availability.lateDelivery ? 'blue' : 'slate'}
            />,
          ])}
          rowBackgrounds={response.rows.map((row) =>
            row.riskLevel === 'HIGH'
              ? '#fef2f2'
              : row.riskLevel === 'MEDIUM'
                ? '#fffbeb'
                : '#f0fdf4',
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

import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Badge, Card, CardTitle, DataTable, EmptyState, FilterPill, InlineInput, LoadingCard, PageHeader, PageScroll, StatCard } from '@/components/app/ui';
import { analyticsApi } from '@/api/analytics/client';
import {
  buildAnalyticsCacheKey,
  getAnalyticsCache,
  setAnalyticsCache,
} from '@/lib/analytics-session-cache';
import { labelAvailability, labelRiskLevel } from '@/lib/ui-labels';
import { useSession } from '@/providers/session-provider';
import { LateDeliveryResponse } from '@/types/contracts';

const CACHE_ENDPOINT = 'late-delivery';
const SEARCH_DEBOUNCE_MS = 300;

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
        setError(loadError instanceof Error ? loadError.message : 'No se pudo cargar el análisis de entrega tardía');
      } finally {
        setLoading(false);
      }
    }

    void load();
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
        <EmptyState title="Entrega tardía no disponible" description={error ?? 'Sin respuesta del servidor'} />
      </PageScroll>
    );
  }

  return (
    <PageScroll>
      <PageHeader
        eyebrow="Módulo 2"
        title="Riesgo de entrega tardía"
        description="Clasificación de riesgo por pedido según el dataset consolidado."
      />

      <View style={{ flexDirection: 'row', gap: 16, flexWrap: 'wrap' }}>
        <StatCard label="Pedidos" value={response.summary.total.toLocaleString()} accent="#2563eb" detail="Total" />
        <StatCard label="Riesgo alto" value={`${response.summary.highPercent}%`} accent="#dc2626" detail={`${response.summary.high} pedidos`} />
        <StatCard label="Riesgo medio" value={`${response.summary.mediumPercent}%`} accent="#f59e0b" detail={`${response.summary.medium} pedidos`} />
        <StatCard label="Riesgo bajo" value={`${response.summary.lowPercent}%`} accent="#16a34a" detail={`${response.summary.low} pedidos`} />
      </View>

      <View style={{ flexDirection: 'row', gap: 16, flexWrap: 'wrap' }}>
        <Card style={[styles.chartCard, { flex: 1.2, minWidth: 320 }]}>
          <CardTitle>Distribución de riesgo</CardTitle>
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
          columns={['Pedido', 'Región', 'Envío', 'Dif.', 'Riesgo', 'Completitud', 'Módulo listo']}
          rows={response.rows.map((row) => [
            row.orderId,
            row.region ?? '-',
            row.shippingMode ?? '-',
            row.difference.toString(),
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
            `${row.completeness}%`,
            <Badge
              label={labelAvailability(row.availability.lateDelivery)}
              tone={row.availability.lateDelivery ? 'blue' : 'slate'}
            />,
          ])}
          rowBackgrounds={response.rows.map((row) =>
            row.riskLevel === 'HIGH'
              ? '#fef2f2'
              : row.riskLevel === 'MEDIUM'
                ? '#fffbeb'
                : '#f0fdf4',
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
