import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { PredictivePrioritizationCard } from '@/components/app/prediction/predictive-prioritization-card';
import { Card, CardTitle, EmptyState, LoadingCard, MetricBarList, PageHeader, PageScroll, StatCard } from '@/components/app/ui';
import { analyticsApi } from '@/api/analytics/client';
import { datasetsApi } from '@/api/datasets/client';
import { formatCompactCurrency, formatCurrency, formatShare } from '@/lib/format-currency';
import { MODULE_LABELS } from '@/lib/ui-labels';
import { useSession } from '@/providers/session-provider';
import { predictivePrioritizationService } from '@/services/predictive-prioritization.service';
import { DashboardResponse, DatasetMetadata, PredictionResult } from '@/types/contracts';

export default function DashboardScreen() {
  const { accessToken } = useSession();
  const [dashboard, setDashboard] = useState<DashboardResponse | null>(null);
  const [dataset, setDataset] = useState<DatasetMetadata | null>(null);
  const [priorities, setPriorities] = useState<PredictionResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!accessToken) {
        return;
      }

      setLoading(true);
      try {
        const [nextDashboard, nextDataset, nextPriorities] = await Promise.all([
          analyticsApi.dashboard(accessToken),
          datasetsApi.current(accessToken),
          predictivePrioritizationService.getPrioritization(accessToken),
        ]);
        setDashboard(nextDashboard.data);
        setDataset(nextDataset.data);
        setPriorities(nextPriorities);
        setError(null);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : 'No se pudo cargar el panel');
      } finally {
        setLoading(false);
      }
    }

    void load();
  }, [accessToken]);

  if (loading) {
    return (
      <PageScroll>
        <LoadingCard label="Cargando panel..." />
      </PageScroll>
    );
  }

  if (error || !dashboard || !dataset) {
    return (
      <PageScroll>
        <EmptyState title="Panel no disponible" description={error ?? 'Faltan datos del panel'} />
      </PageScroll>
    );
  }

  const totalRevenue = dashboard.summary.totalRevenue;
  const marketColors = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];
  const readinessItems = [
    { label: MODULE_LABELS.lateDelivery, value: dataset.coverage.lateDelivery.percentage },
    { label: MODULE_LABELS.financialImpact, value: dataset.coverage.financialImpact.percentage },
    { label: MODULE_LABELS.customerDeterioration, value: dataset.coverage.customerDeterioration.percentage },
  ];
  const datasetLabel =
    dataset.lastUpdatedAt != null
      ? `Actualizado ${new Date(dataset.lastUpdatedAt).toLocaleDateString()}`
      : `${dataset.rowCount.toLocaleString()} filas`;

  return (
    <PageScroll>
      <PageHeader
        eyebrow="Visión general"
        title="Panel global"
        description="Vista en tiempo real del dataset consolidado de SILOC."
      />

      <View style={{ flexDirection: 'row', gap: 16, flexWrap: 'wrap' }}>
        <StatCard label="Pedidos consolidados" value={dataset.rowCount.toLocaleString()} accent="#2563eb" detail="Datos" />
        <StatCard label="Ingresos totales" value={formatCurrency(dashboard.summary.totalRevenue)} accent="#16a34a" detail="Ventas" />
        <StatCard label="Tasa a tiempo" value={`${dashboard.summary.onTimeRate}%`} accent="#f59e0b" detail="SLA" />
        <StatCard label="Cargas" value={dataset.uploadCount.toString()} accent="#7c3aed" detail="Historial" />
      </View>

      <View style={{ flexDirection: 'row', gap: 16, flexWrap: 'wrap' }}>
        <Card style={[styles.heroCard, { flex: 1.35, minWidth: 320 }]}>
          <View style={styles.heroHeader}>
            <View>
              <CardTitle>Centro de mercados</CardTitle>
              <Text style={styles.heroText}>
                Distribución de ingresos y preparación operativa del dataset activo de SILOC.
              </Text>
            </View>
            <View style={styles.heroBadge}>
              <Text style={styles.heroBadgeText}>{datasetLabel}</Text>
            </View>
          </View>

          {dataset.rowCount === 0 ? (
            <EmptyState
              title="Sin datos consolidados"
              description="Sube un CSV o XLSX en Cargas de datos para poblar ingresos, mercados y cobertura operativa."
            />
          ) : (
            <>
              <View style={styles.marketStage}>
                <View style={styles.marketOrb}>
                  <View style={styles.marketOrbInner}>
                    <Text style={styles.marketOrbTitle}>Ingresos (ventas)</Text>
                    <Text style={styles.marketOrbValue}>{formatCompactCurrency(totalRevenue)}</Text>
                    <Text style={styles.marketOrbSubcopy}>
                      {dashboard.summary.totalShipments.toLocaleString()} pedidos · {dashboard.summary.onTimeRate}% a tiempo
                    </Text>
                  </View>
                </View>
                <View style={styles.marketLegend}>
                  {dashboard.marketBreakdown.length > 0 ? (
                    dashboard.marketBreakdown.slice(0, 5).map((item, index) => (
                      <View key={item.label} style={styles.marketLegendRow}>
                        <View
                          style={[
                            styles.marketDot,
                            { backgroundColor: marketColors[index % marketColors.length] },
                          ]}
                        />
                        <Text style={styles.marketLabel}>{item.label}</Text>
                        <Text style={styles.marketShare}>{formatShare(item.value, totalRevenue)}</Text>
                        <Text style={styles.marketValue}>{formatCompactCurrency(item.value)}</Text>
                      </View>
                    ))
                  ) : (
                    <EmptyState
                      title="Sin mercados"
                      description="El dataset cargado no incluye valores en la columna Mercado."
                    />
                  )}
                </View>
              </View>

              {/* <View style={styles.readinessBlock}>
                <Text style={styles.readinessTitle}>Preparación operativa</Text>
                <Text style={styles.readinessSubcopy}>
                  {dataset.coverage.lateDelivery.eligible}/{dataset.coverage.lateDelivery.total} entrega ·{' '}
                  {dataset.coverage.financialImpact.eligible}/{dataset.coverage.financialImpact.total} finanzas ·{' '}
                  {dataset.coverage.customerDeterioration.eligible}/{dataset.coverage.customerDeterioration.total}{' '}
                  clientes
                </Text>
                <MetricBarList
                  items={readinessItems}
                  color="#2563eb"
                  formatValue={(value) => `${value.toFixed(1)}%`}
                />
              </View> */}
            </>
          )}
        </Card>

        {/* <Card style={{ flex: 1, minWidth: 280 }}>
          <CardTitle>Cobertura por módulo</CardTitle>
          <MetricBarList
            items={[
              { label: MODULE_LABELS.lateDelivery, value: dataset.coverage.lateDelivery.percentage },
              { label: MODULE_LABELS.financialImpact, value: dataset.coverage.financialImpact.percentage },
              {
                label: MODULE_LABELS.customerDeterioration,
                value: dataset.coverage.customerDeterioration.percentage,
              },
            ]}
            color="#2563eb"
            formatValue={(value) => `${value.toFixed(2)}%`}
          />
        </Card> */}

        <Card style={{ flex: 1, minWidth: 280 }}>
          <CardTitle>Principales mercados por ingreso</CardTitle>
          {dashboard.marketBreakdown.length > 0 ? (
            <MetricBarList
              items={dashboard.marketBreakdown}
              color="#0891b2"
              formatValue={(value) => formatCurrency(value)}
            />
          ) : (
            <EmptyState title="Sin datos de mercado" description="Sube un dataset válido para poblar esta vista." />
          )}
        </Card>
      </View>

      <View style={{ flexDirection: 'row', gap: 16, flexWrap: 'wrap' }}>
        <Card style={{ flex: 1, minWidth: 280 }}>
          <CardTitle>Regiones</CardTitle>
          <MetricBarList
            items={dashboard.regionBreakdown}
            color="#9333ea"
            formatValue={(value) => formatCurrency(value)}
          />
        </Card>

        <Card style={{ flex: 1, minWidth: 280 }}>
          <CardTitle>Categorías</CardTitle>
          <MetricBarList
            items={dashboard.categoryBreakdown}
            color="#ea580c"
            formatValue={(value) => formatCurrency(value)}
          />
        </Card>
      </View>

      <View style={{ flexDirection: 'row', gap: 16, flexWrap: 'wrap' }}>
        <PredictivePrioritizationCard items={priorities} />

        <Card style={{ flex: 1, minWidth: 300 }}>
          <CardTitle>Principales mercados por ingreso</CardTitle>
          {dashboard.marketBreakdown.slice(0, 5).map((market, index) => (
            <View key={market.label} style={styles.rankRow}>
              <View style={styles.rankBadge}>
                <Text style={styles.rankBadgeText}>{index + 1}</Text>
              </View>
              <View style={styles.rankCopy}>
                <Text style={styles.rankLabel}>{market.label}</Text>
                <Text style={styles.rankSubcopy}>Concentración de ingresos</Text>
              </View>
              <Text style={styles.rankValue}>{formatCompactCurrency(market.value)}</Text>
            </View>
          ))}
        </Card>

        <Card style={{ flex: 1, minWidth: 300 }}>
          <CardTitle>Resumen operativo</CardTitle>
          <View style={styles.snapshotRow}>
            <Text style={styles.snapshotLabel}>Pedidos tardíos</Text>
            <Text style={styles.snapshotValue}>{dashboard.summary.lateOrders}</Text>
          </View>
          <View style={styles.snapshotRow}>
            <Text style={styles.snapshotLabel}>Tasa a tiempo</Text>
            <Text style={styles.snapshotValue}>{dashboard.summary.onTimeRate}%</Text>
          </View>
          <View style={styles.snapshotRow}>
            <Text style={styles.snapshotLabel}>Filas listas para finanzas</Text>
            <Text style={styles.snapshotValue}>
              {dataset.coverage.financialImpact.eligible}/{dataset.coverage.financialImpact.total}
            </Text>
          </View>
          <View style={styles.snapshotRow}>
            <Text style={styles.snapshotLabel}>Filas listas para clientes</Text>
            <Text style={styles.snapshotValue}>
              {dataset.coverage.customerDeterioration.eligible}/{dataset.coverage.customerDeterioration.total}
            </Text>
          </View>
        </Card>
      </View>
    </PageScroll>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    backgroundColor: '#ffffff',
  },
  heroHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
    flexWrap: 'wrap',
  },
  heroText: {
    color: '#475569',
    maxWidth: 420,
    lineHeight: 20,
  },
  heroBadge: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: '#dbeafe',
  },
  heroBadgeText: {
    color: '#1d4ed8',
    fontWeight: '700',
    fontSize: 12,
  },
  marketStage: {
    flexDirection: 'row',
    gap: 20,
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  marketOrb: {
    width: 260,
    height: 260,
    borderRadius: 999,
    backgroundColor: '#0f172a',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#0f172a',
    shadowOpacity: 0.25,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
  },
  marketOrbInner: {
    width: 176,
    height: 176,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(37,99,235,0.18)',
    padding: 16,
  },
  marketOrbTitle: {
    color: '#cbd5e1',
    fontSize: 14,
    marginBottom: 6,
  },
  marketOrbValue: {
    color: '#ffffff',
    fontSize: 32,
    fontWeight: '800',
    textAlign: 'center',
  },
  marketOrbSubcopy: {
    color: '#94a3b8',
    fontSize: 12,
    marginTop: 8,
    textAlign: 'center',
    lineHeight: 16,
  },
  marketLegend: {
    flex: 1,
    minWidth: 240,
    gap: 12,
  },
  marketLegendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 14,
    backgroundColor: '#f8fafc',
  },
  marketDot: {
    width: 12,
    height: 12,
    borderRadius: 999,
  },
  marketLabel: {
    flex: 1,
    color: '#1f2937',
    fontWeight: '600',
  },
  marketShare: {
    color: '#64748b',
    fontWeight: '600',
    fontSize: 12,
    minWidth: 44,
    textAlign: 'right',
  },
  marketValue: {
    color: '#0f172a',
    fontWeight: '700',
    minWidth: 72,
    textAlign: 'right',
  },
  readinessBlock: {
    marginTop: 20,
    gap: 10,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  readinessTitle: {
    color: '#0f172a',
    fontWeight: '800',
    fontSize: 15,
  },
  readinessSubcopy: {
    color: '#64748b',
    fontSize: 12,
    lineHeight: 18,
  },
  rankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  rankBadge: {
    width: 34,
    height: 34,
    borderRadius: 999,
    backgroundColor: '#e2e8f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  rankBadgeText: {
    color: '#334155',
    fontWeight: '800',
  },
  rankCopy: {
    flex: 1,
    gap: 2,
  },
  rankLabel: {
    color: '#0f172a',
    fontWeight: '700',
  },
  rankSubcopy: {
    color: '#64748b',
    fontSize: 12,
  },
  rankValue: {
    color: '#0f172a',
    fontWeight: '700',
  },
  snapshotRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  snapshotLabel: {
    color: '#475569',
  },
  snapshotValue: {
    color: '#0f172a',
    fontWeight: '800',
  },
});
