import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';

import { AlertDetailModal } from '@/components/app/alert-log/alert-detail-modal';
import { ProbabilityBar } from '@/components/app/prediction/probability-bar';
import { RiskBadge } from '@/components/app/prediction/risk-badge';
import { StatusBadge } from '@/components/app/shared/status-badge';
import { Button, Card, CardTitle, DataTable, EmptyState, FilterPill, InlineInput, LoadingCard, PageHeader, PageScroll, StatCard } from '@/components/app/ui';
import { labelChannel, labelRiskLevel, labelStatus } from '@/lib/ui-labels';
import { useSession } from '@/providers/session-provider';
import { alertLogService } from '@/services/alert-log.service';
import { AlertDetail, AlertLog, AlertStatus, RiskLevel } from '@/types/contracts';

const STATUS_FILTERS: Array<AlertStatus | 'todos'> = ['todos', 'generado', 'pendiente', 'enviado', 'fallido', 'leido'];
const RISK_FILTERS: Array<RiskLevel | 'todos'> = ['todos', 'medium', 'high', 'critical'];

export default function AlertLogScreen() {
  const { accessToken } = useSession();
  const [logs, setLogs] = useState<AlertLog[]>([]);
  const [status, setStatus] = useState<AlertStatus | 'todos'>('todos');
  const [riskLevel, setRiskLevel] = useState<RiskLevel | 'todos'>('todos');
  const [client, setClient] = useState('');
  const [detail, setDetail] = useState<AlertDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      if (!accessToken) return;
      setLoading(true);
      try {
        setLogs(await alertLogService.getLogs(accessToken, { status, riskLevel, client }));
        setError(null);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : 'No se pudo cargar la bitácora');
      } finally {
        setLoading(false);
      }
    }

    void load();
  }, [accessToken, status, riskLevel, client]);

  async function openDetail(id: string) {
    if (!accessToken) return;
    setDetail(await alertLogService.getDetail(accessToken, id));
  }

  if (loading) {
    return (
      <PageScroll>
        <LoadingCard label="Cargando bitácora..." />
      </PageScroll>
    );
  }

  if (error) {
    return (
      <PageScroll>
        <EmptyState title="Bitácora no disponible" description={error} />
      </PageScroll>
    );
  }

  return (
    <PageScroll>
      <PageHeader
        eyebrow="Automatización"
        title="Bitácora de alertas"
        description="Registro trazable de alertas generadas por el sistema predictivo."
      />

      <View style={{ flexDirection: 'row', gap: 16, flexWrap: 'wrap' }}>
        <StatCard label="Alertas enviadas" value={logs.filter((log) => log.status === 'enviado').length.toString()} accent="#16a34a" detail="Filtro actual" />
        <StatCard label="Fallidas" value={logs.filter((log) => log.status === 'fallido').length.toString()} accent="#dc2626" detail="Requiere acción" />
        <StatCard label="Leídas" value={logs.filter((log) => log.status === 'leido').length.toString()} accent="#2563eb" detail="Confirmadas" />
        <StatCard label="Críticas" value={logs.filter((log) => log.riskLevel === 'critical').length.toString()} accent="#f97316" detail="Prioridad" />
      </View>

      <Card>
        <CardTitle>Filtros</CardTitle>
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          {STATUS_FILTERS.map((item) => (
            <FilterPill key={item} label={labelStatus(item)} active={status === item} onPress={() => setStatus(item)} />
          ))}
        </View>
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          {RISK_FILTERS.map((item) => (
            <FilterPill key={item} label={labelRiskLevel(item)} active={riskLevel === item} onPress={() => setRiskLevel(item)} />
          ))}
        </View>
        <InlineInput value={client} onChangeText={setClient} placeholder="Filtrar cliente" width={260} />
      </Card>

      <Card>
        <CardTitle>Alertas</CardTitle>
        {logs.length === 0 ? (
          <EmptyState title="Sin alertas" description="No hay registros para los filtros seleccionados." />
        ) : (
          <DataTable
            columns={['ID', 'Cliente', 'Pedido', 'Tipo', 'Riesgo', 'Probabilidad', 'Medio', 'Fecha', 'Estado', 'Acción']}
            rows={logs.map((log) => [
              log.id,
              log.clientName,
              log.orderId ?? '-',
              log.alertType,
              <RiskBadge riskLevel={log.riskLevel} />,
              <ProbabilityBar value={log.probability} />,
              log.channel ? labelChannel(log.channel) : '-',
              new Date(log.createdAt).toLocaleString(),
              <StatusBadge status={log.status} />,
              <Button label="Ver detalle" variant="secondary" onPress={() => void openDetail(log.id)} />,
            ])}
          />
        )}
      </Card>

      <Text style={{ color: '#64748b' }}>Mostrando {logs.length} alertas ordenadas de más reciente a más antigua.</Text>
      <AlertDetailModal
        detail={detail}
        visible={Boolean(detail)}
        onClose={() => setDetail(null)}
        onUpdated={(updated) => {
          setDetail(updated);
          setLogs((current) =>
            current.map((log) => (log.id === updated.id ? { ...log, status: updated.status } : log)),
          );
        }}
      />
    </PageScroll>
  );
}
