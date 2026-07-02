import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AlertTemplateModal } from '@/components/app/alerts/alert-template-modal';
import { EmailSettingsCard } from '@/components/app/alerts/email-settings-card';
import { RiskBadge } from '@/components/app/prediction/risk-badge';
import { Badge, Button, Card, CardTitle, EmptyState, LoadingCard, PageHeader, PageScroll } from '@/components/app/ui';
import { labelAlertModule, labelChannel, labelFrequency } from '@/lib/ui-labels';
import { useSession } from '@/providers/session-provider';
import { alertsService } from '@/services/alerts.service';
import { AlertConfig, AlertEmailSettings } from '@/types/contracts';

export default function AlertsScreen() {
  const { accessToken } = useSession();
  const [configs, setConfigs] = useState<AlertConfig[]>([]);
  const [emailSettings, setEmailSettings] = useState<AlertEmailSettings | null>(null);
  const [selected, setSelected] = useState<AlertConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingEmail, setSavingEmail] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    if (!accessToken) return;
    setLoading(true);
    try {
      const [nextConfigs, nextEmailSettings] = await Promise.all([
        alertsService.getConfigs(accessToken),
        alertsService.getEmailSettings(accessToken),
      ]);
      setConfigs(nextConfigs);
      setEmailSettings(nextEmailSettings);
      setError(null);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'No se pudieron cargar alertas');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, [accessToken]);

  async function toggle(id: string) {
    if (!accessToken) return;
    const next = await alertsService.toggleConfig(accessToken, id);
    setConfigs((current) => current.map((item) => (item.id === id ? next : item)));
  }

  async function saveTemplate(body: string) {
    if (!accessToken || !selected) return;
    await alertsService.saveTemplate(accessToken, selected.id, body);
    setSelected(null);
    await load();
  }

  async function saveEmailSettings(payload: Pick<AlertEmailSettings, 'subject' | 'body'>) {
    if (!accessToken) return;
    setSavingEmail(true);
    try {
      setEmailSettings(await alertsService.saveEmailSettings(accessToken, payload));
    } finally {
      setSavingEmail(false);
    }
  }

  if (loading) {
    return (
      <PageScroll>
        <LoadingCard label="Cargando alertas..." />
      </PageScroll>
    );
  }

  return (
    <PageScroll>
      <PageHeader
        eyebrow="Automatización"
        title="Gestión de alertas"
        description="Configura reglas automáticas sobre resultados predictivos y plantillas de mensaje."
      />

      {error ? <EmptyState title="Alertas no disponibles" description={error} /> : null}

      <EmailSettingsCard settings={emailSettings} saving={savingEmail} onSave={saveEmailSettings} />

      <View style={styles.grid}>
        {configs.map((config) => (
          <Card key={config.id} style={styles.card}>
            <View style={styles.header}>
              <View style={styles.titleBlock}>
                <CardTitle>{config.alertType}</CardTitle>
                <Text style={styles.description}>{config.description}</Text>
              </View>
              <Badge label={config.active ? 'Activa' : 'Inactiva'} tone={config.active ? 'green' : 'slate'} />
            </View>

            <View style={styles.metaRow}>
              <Info label="Codigo" value={config.id} />
              <Info label="Modulo" value={labelAlertModule(config.sourceModule)} />
              <Info label="Canal" value={labelChannel(config.channel)} />
              <View style={styles.info}>
                <Text style={styles.label}>Umbral</Text>
                <RiskBadge riskLevel={config.riskThreshold} />
              </View>
              <Info label="Frecuencia" value={labelFrequency(config.frequency)} />
              <Info label="Actualizada" value={new Date(config.updatedAt).toLocaleDateString()} />
            </View>

            <View style={styles.actions}>
              <Pressable onPress={() => void toggle(config.id)} style={[styles.actionButton, config.active && styles.dangerButton]}>
                <Text style={[styles.actionText, config.active && styles.dangerText]}>{config.active ? 'Desactivar' : 'Activar'}</Text>
              </Pressable>
              <Button label="Editar plantilla" variant="secondary" onPress={() => setSelected(config)} />
            </View>
          </Card>
        ))}
      </View>

      <AlertTemplateModal
        config={selected}
        visible={Boolean(selected)}
        onClose={() => setSelected(null)}
        onSave={saveTemplate}
      />
    </PageScroll>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.info}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  card: {
    flex: 1,
    minWidth: 320,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    flexWrap: 'wrap',
  },
  titleBlock: {
    flex: 1,
    minWidth: 220,
    gap: 6,
  },
  description: {
    color: '#64748b',
    lineHeight: 20,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
  },
  info: {
    minWidth: 120,
    gap: 5,
  },
  label: {
    color: '#64748b',
    fontSize: 12,
    fontWeight: '700',
  },
  value: {
    color: '#0f172a',
    fontWeight: '800',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    flexWrap: 'wrap',
    gap: 10,
  },
  actionButton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#dcfce7',
  },
  dangerButton: {
    backgroundColor: '#fee2e2',
  },
  actionText: {
    color: '#166534',
    fontWeight: '800',
  },
  dangerText: {
    color: '#991b1b',
  },
});
