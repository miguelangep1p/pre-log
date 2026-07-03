import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { StatusBadge } from '@/components/app/shared/status-badge';
import { Button, Card, CardTitle, DataTable, EmptyState, FilterPill, LoadingCard, PageHeader, PageScroll, StatCard } from '@/components/app/ui';
import { useAutoRefresh } from '@/hooks/use-auto-refresh';
import { labelFrequency, labelStatus } from '@/lib/ui-labels';
import { useSession } from '@/providers/session-provider';
import { automationService } from '@/services/automation.service';
import { AutomationConfig, AutomationExecution } from '@/types/contracts';

const FLOW = ['BD externa', 'ETL', 'CSV', 'Bucket', 'Modelos', 'Dashboard'];
const AUTO_REFRESH_MS = 10000;

export default function AutomationScreen() {
  const { accessToken } = useSession();
  const [config, setConfig] = useState<AutomationConfig | null>(null);
  const [history, setHistory] = useState<AutomationExecution[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load(showLoading = false) {
    if (!accessToken) return;
    if (showLoading) {
      setLoading(true);
    }
    try {
      const [nextConfig, nextHistory] = await Promise.all([
        automationService.getConfig(accessToken),
        automationService.getHistory(accessToken),
      ]);
      setConfig(nextConfig);
      setHistory(nextHistory);
      setError(null);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'No se pudo cargar la automatización');
    } finally {
      if (showLoading) {
        setLoading(false);
      }
    }
  }

  useEffect(() => {
    void load(true);
  }, [accessToken]);

  useAutoRefresh(() => load(false), AUTO_REFRESH_MS, Boolean(accessToken));

  async function patchConfig(patch: Partial<AutomationConfig>) {
    if (!accessToken || !config) return;
    const next = await automationService.updateConfig(accessToken, patch);
    setConfig(next);
  }

  async function runNow() {
    if (!accessToken) return;
    setBusy(true);
    try {
      await automationService.runNow(accessToken);
      await load(false);
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <PageScroll>
        <LoadingCard label="Cargando automatización..." />
      </PageScroll>
    );
  }

  if (error || !config) {
    return (
      <PageScroll>
        <EmptyState title="Automatización no disponible" description={error ?? 'Sin configuración'} />
      </PageScroll>
    );
  }

  return (
    <PageScroll>
      <PageHeader
        eyebrow="Automatización"
        title="Automatización ETL"
        description="Configuración operativa del flujo de carga automatizada y procesamiento predictivo."
        actions={<Button label={busy ? 'Ejecutando...' : 'Ejecutar ahora'} onPress={runNow} disabled={busy} />}
      />

      <View style={styles.statRow}>
        <StatCard label="Estado" value={config.active ? 'Activa' : 'Inactiva'} accent={config.active ? '#16a34a' : '#64748b'} detail="Programador" />
        <StatCard label="Última ejecución" value={config.lastRunAt ? new Date(config.lastRunAt).toLocaleDateString() : 'Pendiente'} accent="#2563eb" detail={labelStatus(config.lastRunStatus)} />
        <StatCard label="Registros procesados" value={config.processedRecords.toLocaleString()} accent="#f59e0b" detail="Datos" />
      </View>

      <Card>
        <CardTitle>Flujo automatizado</CardTitle>
        <View style={styles.flowRow}>
          {FLOW.map((item, index) => (
            <View key={item} style={styles.flowItem}>
              <View style={styles.flowNode}>
                <Text style={styles.flowIndex}>{index + 1}</Text>
              </View>
              <Text style={styles.flowLabel}>{item}</Text>
              {index < FLOW.length - 1 ? <Text style={styles.arrow}>{'>'}</Text> : null}
            </View>
          ))}
        </View>
      </Card>

      <Card>
        <CardTitle>Configuración</CardTitle>
        <View style={styles.controls}>
          <Pressable onPress={() => void patchConfig({ active: !config.active })} style={[styles.toggle, config.active && styles.toggleActive]}>
            <Text style={[styles.toggleText, config.active && styles.toggleTextActive]}>{config.active ? 'Automatización activa' : 'Automatización inactiva'}</Text>
          </Pressable>
          {(['diaria', 'semanal', 'personalizada'] as const).map((frequency) => (
            <FilterPill key={frequency} label={labelFrequency(frequency)} active={config.frequency === frequency} onPress={() => void patchConfig({ frequency })} />
          ))}
          <Pressable onPress={() => void patchConfig({ keepManualUpload: !config.keepManualUpload })} style={[styles.toggle, config.keepManualUpload && styles.toggleActive]}>
            <Text style={[styles.toggleText, config.keepManualUpload && styles.toggleTextActive]}>Carga manual {config.keepManualUpload ? 'habilitada' : 'deshabilitada'}</Text>
          </Pressable>
        </View>
        <Text style={styles.helper}>Hora programada actual: {config.scheduledTime}</Text>
      </Card>

      <Card>
        <CardTitle>Historial de ejecuciones</CardTitle>
        <DataTable
          columns={['ID', 'Fecha', 'Tipo', 'Estado', 'Registros', 'Archivo', 'Duración', 'Observación']}
          rows={history.map((item) => [
            item.id,
            new Date(item.executedAt).toLocaleString(),
            item.type,
            <StatusBadge status={item.status} />,
            item.processedRecords.toLocaleString(),
            item.filename,
            item.duration,
            item.observation,
          ])}
        />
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
  flowRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
    alignItems: 'center',
  },
  flowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  flowNode: {
    width: 34,
    height: 34,
    borderRadius: 8,
    backgroundColor: '#0f172a',
    justifyContent: 'center',
    alignItems: 'center',
  },
  flowIndex: {
    color: '#ffffff',
    fontWeight: '800',
  },
  flowLabel: {
    color: '#0f172a',
    fontWeight: '700',
  },
  arrow: {
    color: '#94a3b8',
    fontWeight: '800',
  },
  controls: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  toggle: {
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#f8fafc',
  },
  toggleActive: {
    backgroundColor: '#dcfce7',
    borderColor: '#86efac',
  },
  toggleText: {
    color: '#334155',
    fontWeight: '700',
  },
  toggleTextActive: {
    color: '#166534',
  },
  helper: {
    color: '#64748b',
  },
});
