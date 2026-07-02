import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';

import { AlertDetailModal } from '@/components/app/alert-log/alert-detail-modal';
import { ProbabilityBar } from '@/components/app/prediction/probability-bar';
import { RiskBadge } from '@/components/app/prediction/risk-badge';
import { StatusBadge } from '@/components/app/shared/status-badge';
import { Button, Card, CardTitle, DataTable, EmptyState, FilterPill, InlineInput, LoadingCard, PageHeader, PageScroll, StatCard } from '@/components/app/ui';
import { labelAlertModule, labelChannel, labelRiskLevel, labelStatus } from '@/lib/ui-labels';
import { useSession } from '@/providers/session-provider';
import { alertLogService } from '@/services/alert-log.service';
import { AlertDetail, AlertLog, AlertModule, AlertOperationalStatus, AlertStatus, RiskLevel } from '@/types/contracts';

const DISPATCH_FILTERS: Array<AlertStatus | 'todos'> = ['todos', 'pendiente', 'enviado', 'fallido', 'leido'];
const OPERATIONAL_FILTERS: Array<AlertOperationalStatus | 'todos'> = [
  'todos',
  'nueva',
  'en_revision',
  'resuelta',
  'cerrada',
  'descartada',
];
const MODULE_FILTERS: Array<AlertModule | 'todos'> = [
  'todos',
  'lateDelivery',
  'financialImpact',
  'customerDeterioration',
];
const RISK_FILTERS: Array<RiskLevel | 'todos'> = ['todos', 'medium', 'high', 'critical'];

export default function AlertLogScreen() {
  const { accessToken } = useSession();
  const [logs, setLogs] = useState<AlertLog[]>([]);
  const [dispatchStatus, setDispatchStatus] = useState<AlertStatus | 'todos'>('todos');
  const [operationalStatus, setOperationalStatus] = useState<AlertOperationalStatus | 'todos'>('todos');
  const [sourceModule, setSourceModule] = useState<AlertModule | 'todos'>('todos');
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
        setLogs(
          await alertLogService.getLogs(accessToken, {
            dispatchStatus,
            operationalStatus,
            sourceModule,
            riskLevel,
            client,
          }),
        );
        setError(null);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : 'No se pudo cargar la bitacora');
      } finally {
        setLoading(false);
      }
    }

    void load();
  }, [accessToken, dispatchStatus, operationalStatus, sourceModule, riskLevel, client]);

  async function openDetail(id: string) {
    if (!accessToken) return;
    setDetail(await alertLogService.getDetail(accessToken, id));
  }

  if (loading) {
    return (
      <PageScroll>
        <LoadingCard label="Cargando bitacora..." />
      </PageScroll>
    );
  }

  if (error) {
    return (
      <PageScroll>
        <EmptyState title="Bitacora no disponible" description={error} />
      </PageScroll>
    );
  }

  return (
    <PageScroll>
      <PageHeader
        eyebrow="Automatizacion"
        title="Bitacora de alertas"
        description="Registro central de alertas, notificaciones y atencion operativa por modulo."
      />

      <View style={{ flexDirection: 'row', gap: 16, flexWrap: 'wrap' }}>
        <StatCard
          label="Pendientes de envio"
          value={logs.filter((log) => log.dispatchStatus === 'pendiente').length.toString()}
          accent="#f59e0b"
          detail="Filtro actual"
        />
        <StatCard
          label="En revision"
          value={logs.filter((log) => log.operationalStatus === 'en_revision').length.toString()}
          accent="#2563eb"
          detail="Seguimiento"
        />
        <StatCard
          label="Resueltas"
          value={logs.filter((log) => log.operationalStatus === 'resuelta').length.toString()}
          accent="#16a34a"
          detail="Historico"
        />
        <StatCard
          label="Criticas"
          value={logs.filter((log) => log.riskLevel === 'critical').length.toString()}
          accent="#dc2626"
          detail="Prioridad"
        />
      </View>

      <Card>
        <CardTitle>Filtros</CardTitle>
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          {MODULE_FILTERS.map((item) => (
            <FilterPill
              key={item}
              label={item === 'todos' ? 'Todos' : labelAlertModule(item)}
              active={sourceModule === item}
              onPress={() => setSourceModule(item)}
            />
          ))}
        </View>
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          {DISPATCH_FILTERS.map((item) => (
            <FilterPill key={item} label={labelStatus(item)} active={dispatchStatus === item} onPress={() => setDispatchStatus(item)} />
          ))}
        </View>
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          {OPERATIONAL_FILTERS.map((item) => (
            <FilterPill
              key={item}
              label={labelStatus(item)}
              active={operationalStatus === item}
              onPress={() => setOperationalStatus(item)}
            />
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
            columns={['Codigo', 'Modulo', 'Cliente', 'Pedido', 'Riesgo', 'Prob.', 'Canal', 'Envio', 'Operacion', 'Accion']}
            rows={logs.map((log) => [
              log.alertCode,
              labelAlertModule(log.sourceModule),
              log.clientName,
              log.orderId ?? '-',
              <RiskBadge riskLevel={log.riskLevel} />,
              <ProbabilityBar value={log.probability} />,
              labelChannel(log.channel),
              <StatusBadge status={log.dispatchStatus} />,
              <StatusBadge status={log.operationalStatus} />,
              <Button label="Ver detalle" variant="secondary" onPress={() => void openDetail(log.id)} />,
            ])}
          />
        )}
      </Card>

      <Text style={{ color: '#64748b' }}>
        Mostrando {logs.length} alertas ordenadas por actividad reciente.
      </Text>
      <AlertDetailModal
        detail={detail}
        visible={Boolean(detail)}
        onClose={() => setDetail(null)}
        onUpdated={(updated) => {
          setDetail(updated);
          setLogs((current) => current.map((log) => (log.id === updated.id ? { ...log, ...updated } : log)));
        }}
      />
    </PageScroll>
  );
}
