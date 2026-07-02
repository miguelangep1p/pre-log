import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';

import { RiskBadge } from '@/components/app/prediction/risk-badge';
import { Card, CardTitle, DataTable, EmptyState, LoadingCard, MetricBarList, PageHeader, PageScroll, StatCard } from '@/components/app/ui';
import { labelAlertModule } from '@/lib/ui-labels';
import { useSession } from '@/providers/session-provider';
import { alertAnalyticsService } from '@/services/alert-analytics.service';
import { AlertAnalyticsSummary } from '@/types/contracts';

export default function AlertsAnalyticsScreen() {
  const { accessToken } = useSession();
  const [analytics, setAnalytics] = useState<AlertAnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      if (!accessToken) return;
      setLoading(true);
      try {
        setAnalytics(await alertAnalyticsService.getAnalytics(accessToken));
        setError(null);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : 'No se pudo cargar el analisis');
      } finally {
        setLoading(false);
      }
    }

    void load();
  }, [accessToken]);

  if (loading) {
    return (
      <PageScroll>
        <LoadingCard label="Cargando analisis de alertas..." />
      </PageScroll>
    );
  }

  if (error || !analytics) {
    return (
      <PageScroll>
        <EmptyState title="Analisis no disponible" description={error ?? 'Sin datos'} />
      </PageScroll>
    );
  }

  return (
    <PageScroll>
      <PageHeader
        eyebrow="Analisis predictivo"
        title="Analisis de alertas"
        description="Metricas de despacho y atencion sobre la bitacora central."
      />

      <View style={styles.statRow}>
        <StatCard label="Enviadas hoy" value={analytics.sentToday.toString()} accent="#16a34a" detail="Despacho" />
        <StatCard label="Fallidas" value={analytics.failed.toString()} accent="#dc2626" detail="Reintentar" />
        <StatCard label="Leidas" value={analytics.read.toString()} accent="#2563eb" detail="Seguimiento" />
        <StatCard label="Clientes criticos" value={analytics.criticalClients.toString()} accent="#f97316" detail="Riesgo" />
      </View>

      <View style={styles.grid}>
        <Card style={styles.panel}>
          <CardTitle>Alertas por modulo</CardTitle>
          <MetricBarList
            items={analytics.alertsByModule.map((item) => ({ ...item, label: labelAlertModule(item.label) }))}
            color="#0f766e"
            formatValue={(value) => value.toString()}
          />
        </Card>
        <Card style={styles.panel}>
          <CardTitle>Alertas por tipo</CardTitle>
          <MetricBarList items={analytics.alertsByType} color="#2563eb" formatValue={(value) => value.toString()} />
        </Card>
        <Card style={styles.panel}>
          <CardTitle>Despacho por estado</CardTitle>
          <MetricBarList items={analytics.alertsByDispatchStatus} color="#16a34a" formatValue={(value) => value.toString()} />
        </Card>
      </View>

      <View style={styles.grid}>
        <Card style={styles.panel}>
          <CardTitle>Operacion por estado</CardTitle>
          <MetricBarList
            items={analytics.alertsByOperationalStatus}
            color="#f97316"
            formatValue={(value) => value.toString()}
          />
        </Card>
        <Card style={styles.panel}>
          <CardTitle>Ultimos 7 dias</CardTitle>
          <MetricBarList items={analytics.alertsLast7Days} color="#7c3aed" formatValue={(value) => value.toString()} />
        </Card>
      </View>

      <Card>
        <CardTitle>Top clientes recurrentes</CardTitle>
        {analytics.topClients.length === 0 ? (
          <EmptyState title="Sin recurrencia" description="No hay clientes con alertas para analizar." />
        ) : (
          <DataTable
            columns={['Cliente', 'Alertas', 'Ultima alerta', 'Riesgo actual', 'Accion recomendada']}
            rows={analytics.topClients.map((client) => [
              client.clientName,
              client.alertCount.toString(),
              new Date(client.lastAlertAt).toLocaleString(),
              <RiskBadge riskLevel={client.currentRisk} />,
              <Text style={styles.recommendation}>{client.recommendedAction}</Text>,
            ])}
          />
        )}
      </Card>
    </PageScroll>
  );
}

const styles = {
  statRow: {
    flexDirection: 'row',
    gap: 16,
    flexWrap: 'wrap',
  } as const,
  grid: {
    flexDirection: 'row',
    gap: 16,
    flexWrap: 'wrap',
  } as const,
  panel: {
    flex: 1,
    minWidth: 300,
  } as const,
  recommendation: {
    color: '#475569',
    lineHeight: 18,
  } as const,
};
