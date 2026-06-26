import { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import * as Linking from 'expo-linking';

import { ProbabilityBar } from '@/components/app/prediction/probability-bar';
import { RiskBadge } from '@/components/app/prediction/risk-badge';
import { StatusBadge } from '@/components/app/shared/status-badge';
import { Button, Card, CardTitle, InlineInput } from '@/components/app/ui';
import { whatsappDirectoryService } from '@/services/whatsapp-directory.service';
import { AlertDetail } from '@/types/contracts';

export function AlertDetailModal({
  detail,
  visible,
  onClose,
}: {
  detail: AlertDetail | null;
  visible: boolean;
  onClose: () => void;
}) {
  const [phone, setPhone] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!detail) {
      setPhone('');
      setFeedback(null);
      return;
    }

    setPhone(whatsappDirectoryService.getPhone(detail.clientName, detail.clientPhone));
    setFeedback(null);
  }, [detail]);

  function savePhone() {
    if (!detail) return;
    const normalized = whatsappDirectoryService.savePhone(detail.clientName, phone);
    if (!normalized) {
      setFeedback('Ingresa un numero valido antes de guardarlo.');
      return;
    }

    setPhone(normalized);
    setFeedback('Numero guardado para proximas alertas.');
  }

  async function openWhatsApp() {
    if (!detail) return;

    const normalized = whatsappDirectoryService.normalizePhone(phone);
    if (!normalized) {
      setFeedback('Falta registrar el numero de WhatsApp del cliente.');
      return;
    }

    whatsappDirectoryService.savePhone(detail.clientName, normalized);
    setPhone(normalized);
    setFeedback(null);

    const url = `https://wa.me/${normalized}?text=${encodeURIComponent(detail.message)}`;
    try {
      await Linking.openURL(url);
    } catch {
      setFeedback('No fue posible abrir WhatsApp en este dispositivo.');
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
              <Info label="Mensaje enviado" value={detail.message} />
              <View style={styles.whatsappBlock}>
                <Text style={styles.infoLabel}>WhatsApp del cliente</Text>
                <View style={styles.whatsappRow}>
                  <InlineInput value={phone} onChangeText={setPhone} placeholder="51999999999" width={240} />
                  <Button label="Guardar numero" variant="secondary" onPress={savePhone} />
                  <Button label="Enviar por WhatsApp" onPress={() => void openWhatsApp()} />
                </View>
                <Text style={styles.helpText}>
                  Usa el codigo de pais y sin espacios. El mensaje abre WhatsApp Web o la app nativa segun el dispositivo.
                </Text>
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
  whatsappBlock: {
    gap: 8,
  },
  whatsappRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    alignItems: 'center',
  },
  helpText: {
    color: '#64748b',
    fontSize: 12,
  },
  feedbackText: {
    color: '#0369a1',
    fontSize: 12,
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
