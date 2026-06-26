import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { RiskBadge } from '@/components/app/prediction/risk-badge';
import { Card, CardTitle, DataTable, EmptyState, LoadingCard, MetricBarList, PageHeader, PageScroll, StatCard } from '@/components/app/ui';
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
        setError(loadError instanceof Error ? loadError.message : 'No se pudo cargar el análisis');
      } finally {
        setLoading(false);
      }
    }

    void load();
  }, [accessToken]);

  if (loading) {
    return (
      <PageScroll>
        <LoadingCard label="Cargando análisis de alertas..." />
      </PageScroll>
    );
  }

  if (error || !analytics) {
    return (
      <PageScroll>
        <EmptyState title="Análisis no disponible" description={error ?? 'Sin datos'} />
      </PageScroll>
    );
  }

  return (
    <PageScroll>
      <PageHeader
        eyebrow="Análisis predictivo"
        title="Análisis de alertas"
        description="Métrica operativa generada desde la bitácora de alertas."
      />

      <View style={styles.statRow}>
        <StatCard label="Enviadas hoy" value={analytics.sentToday.toString()} accent="#16a34a" detail="Hoy" />
        <StatCard label="Fallidas" value={analytics.failed.toString()} accent="#dc2626" detail="Error" />
        <StatCard label="Leídas" value={analytics.read.toString()} accent="#2563eb" detail="Confirmadas" />
        <StatCard label="Clientes críticos" value={analytics.criticalClients.toString()} accent="#f97316" detail="Riesgo" />
      </View>

      <View style={styles.grid}>
        <Card style={styles.panel}>
          <CardTitle>Alertas por tipo</CardTitle>
          <MetricBarList items={analytics.alertsByType} color="#2563eb" formatValue={(value) => value.toString()} />
        </Card>
        <Card style={styles.panel}>
          <CardTitle>Alertas por estado</CardTitle>
          <MetricBarList items={analytics.alertsByStatus} color="#16a34a" formatValue={(value) => value.toString()} />
        </Card>
        <Card style={styles.panel}>
          <CardTitle>Últimos 7 días</CardTitle>
          <MetricBarList items={analytics.alertsLast7Days} color="#f97316" formatValue={(value) => value.toString()} />
        </Card>
      </View>

      <Card>
        <CardTitle>Top clientes recurrentes</CardTitle>
        {analytics.topClients.length === 0 ? (
          <EmptyState title="Sin recurrencia" description="No hay clientes con alertas para analizar." />
        ) : (
          <DataTable
            columns={['Cliente', 'Alertas', 'Última alerta', 'Riesgo actual', 'Acción recomendada']}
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

const styles = StyleSheet.create({
  statRow: {
    flexDirection: 'row',
    gap: 16,
    flexWrap: 'wrap',
  },
  grid: {
    flexDirection: 'row',
    gap: 16,
    flexWrap: 'wrap',
  },
  panel: {
    flex: 1,
    minWidth: 300,
  },
  recommendation: {
    color: '#475569',
    lineHeight: 18,
  },
});
