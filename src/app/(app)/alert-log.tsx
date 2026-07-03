import { useEffect, useMemo, useState } from 'react';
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
const VISIBILITY_FILTERS = [
  { label: 'Activas', value: 'active' },
  { label: 'Todas', value: 'all' },
] as const;
const PAGE_SIZE_OPTIONS = [10, 20, 50] as const;
type VisibilityFilter = (typeof VISIBILITY_FILTERS)[number]['value'];
type PageSize = (typeof PAGE_SIZE_OPTIONS)[number];

export default function AlertLogScreen() {
  const { accessToken } = useSession();
  const [logs, setLogs] = useState<AlertLog[]>([]);
  const [visibility, setVisibility] = useState<VisibilityFilter>('active');
  const [dispatchStatus, setDispatchStatus] = useState<AlertStatus | 'todos'>('todos');
  const [operationalStatus, setOperationalStatus] = useState<AlertOperationalStatus | 'todos'>('todos');
  const [sourceModule, setSourceModule] = useState<AlertModule | 'todos'>('todos');
  const [riskLevel, setRiskLevel] = useState<RiskLevel | 'todos'>('todos');
  const [client, setClient] = useState('');
  const [pageSize, setPageSize] = useState<PageSize>(10);
  const [page, setPage] = useState(1);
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

  const visibleLogs = useMemo(
    () => (visibility === 'active' ? logs.filter((log) => log.sourceActive) : logs),
    [logs, visibility],
  );
  const totalPages = Math.max(1, Math.ceil(visibleLogs.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginatedLogs = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return visibleLogs.slice(start, start + pageSize);
  }, [currentPage, pageSize, visibleLogs]);
  const firstItem = visibleLogs.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const lastItem = Math.min(currentPage * pageSize, visibleLogs.length);

  useEffect(() => {
    setPage(1);
  }, [visibility, dispatchStatus, operationalStatus, sourceModule, riskLevel, client, pageSize]);

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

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
          value={visibleLogs.filter((log) => log.dispatchStatus === 'pendiente').length.toString()}
          accent="#f59e0b"
          detail="Filtro actual"
        />
        <StatCard
          label="En revision"
          value={visibleLogs.filter((log) => log.operationalStatus === 'en_revision').length.toString()}
          accent="#2563eb"
          detail="Seguimiento"
        />
        <StatCard
          label="Resueltas"
          value={visibleLogs.filter((log) => log.operationalStatus === 'resuelta').length.toString()}
          accent="#16a34a"
          detail="Historico"
        />
        <StatCard
          label="Criticas"
          value={visibleLogs.filter((log) => log.riskLevel === 'critical').length.toString()}
          accent="#dc2626"
          detail="Prioridad"
        />
      </View>

      <Card>
        <CardTitle>Filtros</CardTitle>
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          {VISIBILITY_FILTERS.map((item) => (
            <FilterPill
              key={item.value}
              label={item.label}
              active={visibility === item.value}
              onPress={() => setVisibility(item.value)}
            />
          ))}
        </View>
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
        {visibleLogs.length === 0 ? (
          <EmptyState title="Sin alertas" description="No hay registros para los filtros seleccionados." />
        ) : (
          <DataTable
            columns={['Codigo', 'Modulo', 'Cliente', 'Pedido', 'Riesgo', 'Prob.', 'Canal', 'Envio', 'Operacion', 'Accion']}
            rows={paginatedLogs.map((log) => [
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

      <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}>
        <Text style={{ color: '#64748b' }}>
          Mostrando {firstItem}-{lastItem} de {visibleLogs.length} alertas ordenadas por actividad reciente.
        </Text>
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <Text style={{ color: '#475569', fontWeight: '700' }}>Por pagina</Text>
          {PAGE_SIZE_OPTIONS.map((option) => (
            <FilterPill
              key={option}
              label={option.toString()}
              active={pageSize === option}
              onPress={() => setPageSize(option)}
            />
          ))}
          <Button label="Anterior" variant="secondary" disabled={currentPage === 1} onPress={() => setPage((value) => Math.max(1, value - 1))} />
          <Text style={{ color: '#0f172a', fontWeight: '700' }}>
            {currentPage}/{totalPages}
          </Text>
          <Button
            label="Siguiente"
            variant="secondary"
            disabled={currentPage === totalPages}
            onPress={() => setPage((value) => Math.min(totalPages, value + 1))}
          />
        </View>
      </View>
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
