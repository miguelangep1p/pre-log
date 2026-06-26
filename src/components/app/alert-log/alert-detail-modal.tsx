import { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { ProbabilityBar } from '@/components/app/prediction/probability-bar';
import { RiskBadge } from '@/components/app/prediction/risk-badge';
import { StatusBadge } from '@/components/app/shared/status-badge';
import { Button, Card, CardTitle, InlineInput } from '@/components/app/ui';
import { useSession } from '@/providers/session-provider';
import { alertLogService } from '@/services/alert-log.service';
import { AlertDetail } from '@/types/contracts';

function normalizeDisplayPhone(value?: string | null) {
  if (!value) return '';
  return value.replace(/\D/g, '');
}

export function AlertDetailModal({
  detail,
  visible,
  onClose,
  onUpdated,
}: {
  detail: AlertDetail | null;
  visible: boolean;
  onClose: () => void;
  onUpdated?: (detail: AlertDetail) => void;
}) {
  const { accessToken } = useSession();
  const [phone, setPhone] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [sendingWhatsApp, setSendingWhatsApp] = useState(false);

  useEffect(() => {
    if (!detail) {
      setPhone('');
      setFeedback(null);
      return;
    }

    setPhone(normalizeDisplayPhone(detail.testDestinationPhone));
    setFeedback(null);
  }, [detail]);

  async function sendByChannel(channel: 'email' | 'whatsapp') {
    if (!detail || !accessToken) return;

    if (channel === 'whatsapp' && !normalizeDisplayPhone(phone)) {
      return;
    }

    const setSending = channel === 'email' ? setSendingEmail : setSendingWhatsApp;
    setSending(true);
    setFeedback(null);

    try {
      await alertLogService.dispatch(accessToken, detail.id, {
        channel,
        phone: channel === 'whatsapp' ? normalizeDisplayPhone(phone) : undefined,
      });
      const updated = await alertLogService.getDetail(accessToken, detail.id);
      onUpdated?.(updated);
      setFeedback('Enviado correctamente');
    } catch {
      setFeedback(null);
    } finally {
      setSending(false);
    }
  }

  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Card style={styles.modalCard}>
          <View style={styles.header}>
            <CardTitle>Detalle de alerta</CardTitle>
            <Pressable onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeText}>x</Text>
            </Pressable>
          </View>
          {detail ? (
            <>
              <View style={styles.grid}>
                <Info label="Cliente" value={detail.clientName} />
                <Info label="Pedido" value={detail.orderId ?? '-'} />
                <Info label="Tipo" value={detail.alertType} />
                <View style={styles.infoBlock}>
                  <Text style={styles.infoLabel}>Riesgo</Text>
                  <RiskBadge riskLevel={detail.riskLevel} />
                </View>
                <View style={styles.infoBlock}>
                  <Text style={styles.infoLabel}>Estado</Text>
                  <StatusBadge status={detail.status} />
                </View>
                <View style={styles.infoBlock}>
                  <Text style={styles.infoLabel}>Probabilidad</Text>
                  <ProbabilityBar value={detail.probability} />
                </View>
              </View>
              <Info label="Modelo" value={detail.modelName} />
              <Info label="Factor principal" value={detail.mainFactor} />
              <Info label="Recomendación" value={detail.recommendation} />
              <Info label="Mensaje" value={detail.message} />
              <View style={styles.sendBlock}>
                <Text style={styles.infoLabel}>Teléfono de envío</Text>
                <View style={styles.sendRow}>
                  <InlineInput value={phone} onChangeText={setPhone} placeholder="51999999999" width={240} />
                  <Button
                    label={sendingWhatsApp ? 'Enviando...' : 'Enviar por WhatsApp'}
                    onPress={() => void sendByChannel('whatsapp')}
                    disabled={sendingWhatsApp || sendingEmail}
                  />
                  <Button
                    label={sendingEmail ? 'Enviando...' : 'Enviar por Correo'}
                    variant="secondary"
                    onPress={() => void sendByChannel('email')}
                    disabled={sendingWhatsApp || sendingEmail}
                  />
                </View>
                {feedback ? <Text style={styles.feedbackText}>{feedback}</Text> : null}
              </View>
              <View style={styles.timeline}>
                <Text style={styles.infoLabel}>Línea de tiempo</Text>
                {detail.timeline.map((event) => (
                  <View key={`${event.event}-${event.timestamp}`} style={styles.timelineRow}>
                    <View style={styles.timelineDot} />
                    <Text style={styles.timelineText}>{event.event}</Text>
                    <Text style={styles.timelineDate}>{new Date(event.timestamp).toLocaleString()}</Text>
                  </View>
                ))}
              </View>
            </>
          ) : null}
        </Card>
      </View>
    </Modal>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoBlock}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.42)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 820,
    maxHeight: '92%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#e2e8f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeText: {
    color: '#0f172a',
    fontWeight: '800',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  infoBlock: {
    minWidth: 180,
    flex: 1,
    gap: 5,
  },
  infoLabel: {
    color: '#64748b',
    fontSize: 12,
    fontWeight: '700',
  },
  infoValue: {
    color: '#0f172a',
    fontWeight: '700',
    lineHeight: 20,
  },
  timeline: {
    gap: 10,
  },
  sendBlock: {
    gap: 8,
  },
  sendRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    alignItems: 'center',
  },
  feedbackText: {
    color: '#16a34a',
    fontSize: 13,
    fontWeight: '700',
  },
  timelineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flexWrap: 'wrap',
  },
  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: 999,
    backgroundColor: '#2563eb',
  },
  timelineText: {
    color: '#0f172a',
    fontWeight: '700',
  },
  timelineDate: {
    color: '#64748b',
    fontSize: 12,
  },
});
