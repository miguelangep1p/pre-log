import { useEffect, useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { ProbabilityBar } from "@/components/app/prediction/probability-bar";
import { RiskBadge } from "@/components/app/prediction/risk-badge";
import { StatusBadge } from "@/components/app/shared/status-badge";
import { Button, Card, CardTitle, InlineInput } from "@/components/app/ui";
import { labelAlertModule } from "@/lib/ui-labels";
import { useSession } from "@/providers/session-provider";
import { alertLogService } from "@/services/alert-log.service";
import { AlertDetail, AlertOperationalStatus } from "@/types/contracts";

function normalizeDisplayPhone(value?: string | null) {
  if (!value) return "";
  return value.replace(/\D/g, "");
}

const OPERATIONAL_ACTIONS: AlertOperationalStatus[] = [
  "en_revision",
  "resuelta",
  "cerrada",
  "descartada",
];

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
  const [phone, setPhone] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState<string | null>(null);

  useEffect(() => {
    if (!detail) {
      setPhone("");
      setFeedback(null);
      return;
    }

    setPhone(normalizeDisplayPhone(detail.testDestinationPhone));
    setFeedback(null);
  }, [detail]);

  async function refreshCurrent() {
    if (!detail || !accessToken) return;
    const updated = await alertLogService.getDetail(accessToken, detail.id);
    onUpdated?.(updated);
  }

  async function sendByChannel(channel: "email" | "whatsapp") {
    if (!detail || !accessToken) return;
    if (channel === "whatsapp" && !normalizeDisplayPhone(phone)) {
      return;
    }

    setBusyAction(channel);
    setFeedback(null);
    try {
      await alertLogService.dispatch(accessToken, detail.id, {
        channel,
        phone:
          channel === "whatsapp" ? normalizeDisplayPhone(phone) : undefined,
      });
      await refreshCurrent();
      setFeedback("Notificacion enviada correctamente");
    } catch {
      setFeedback("No se pudo enviar la notificacion");
    } finally {
      setBusyAction(null);
    }
  }

  async function updateOperationalStatus(nextStatus: AlertOperationalStatus) {
    if (!detail || !accessToken) return;
    setBusyAction(nextStatus);
    setFeedback(null);
    try {
      const updated = await alertLogService.updateState(
        accessToken,
        detail.id,
        {
          operationalStatus: nextStatus,
        },
      );
      onUpdated?.(updated);
      setFeedback("Estado operativo actualizado");
    } catch {
      setFeedback("No se pudo actualizar el estado operativo");
    } finally {
      setBusyAction(null);
    }
  }

  async function markAsRead() {
    if (!detail || !accessToken) return;
    setBusyAction("leido");
    setFeedback(null);
    try {
      const updated = await alertLogService.updateState(
        accessToken,
        detail.id,
        {
          dispatchStatus: "leido",
        },
      );
      onUpdated?.(updated);
      setFeedback("Alerta marcada como leida");
    } catch {
      setFeedback("No se pudo marcar la alerta como leida");
    } finally {
      setBusyAction(null);
    }
  }

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <Card style={styles.modalCard}>
          <View style={styles.header}>
            <CardTitle>Detalle de alerta</CardTitle>
            <Pressable onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeText}>x</Text>
            </Pressable>
          </View>

          {detail ? (
            <ScrollView
              style={styles.contentScroll}
              contentContainerStyle={styles.contentContainer}
              showsVerticalScrollIndicator
            >
              <View style={styles.grid}>
                <Info label="Codigo" value={detail.alertCode} />
                <Info
                  label="Modulo"
                  value={labelAlertModule(detail.sourceModule)}
                />
                <Info label="Cliente" value={detail.clientName} />
                <Info label="Pedido" value={detail.orderId ?? "-"} />
                <Info label="Tipo" value={detail.alertType} />
                <View style={styles.infoBlock}>
                  <Text style={styles.infoLabel}>Riesgo</Text>
                  <RiskBadge riskLevel={detail.riskLevel} />
                </View>
                <View style={styles.infoBlock}>
                  <Text style={styles.infoLabel}>Envio</Text>
                  <StatusBadge status={detail.dispatchStatus} />
                </View>
                <View style={styles.infoBlock}>
                  <Text style={styles.infoLabel}>Operacion</Text>
                  <StatusBadge status={detail.operationalStatus} />
                </View>
                <View style={styles.infoBlock}>
                  <Text style={styles.infoLabel}>Probabilidad</Text>
                  <ProbabilityBar value={detail.probability} />
                </View>
              </View>

              <View style={styles.stackSection}>
                <Info label="Modelo" value={detail.modelName} />
              </View>

              <View style={styles.stackSection}>
                <Info label="Factor principal" value={detail.mainFactor} />
              </View>

              <View style={styles.stackSection}>
                <Info label="Recomendacion" value={detail.recommendation} />
              </View>

              <View style={styles.stackSection}>
                <Info label="Mensaje" value={detail.message} />
              </View>

              <View style={styles.actionBlock}>
                <Text style={styles.infoLabel}>Actualizar atencion</Text>
                <View style={styles.actionRow}>
                  {OPERATIONAL_ACTIONS.map((status) => (
                    <Button
                      key={status}
                      label={status.replaceAll("_", " ")}
                      variant="secondary"
                      onPress={() => void updateOperationalStatus(status)}
                      disabled={busyAction !== null}
                    />
                  ))}
                  <Button
                    label="Marcar leida"
                    variant="secondary"
                    onPress={() => void markAsRead()}
                    disabled={
                      busyAction !== null ||
                      !["enviado", "leido"].includes(detail.dispatchStatus)
                    }
                  />
                </View>
              </View>

              <View style={styles.sendBlock}>
                <Text style={styles.infoLabel}>Telefono de envio</Text>
                <View style={styles.sendRow}>
                  <InlineInput
                    value={phone}
                    onChangeText={setPhone}
                    placeholder="51999999999"
                    width={240}
                  />
                  <Button
                    label={
                      busyAction === "whatsapp"
                        ? "Enviando..."
                        : "Enviar por WhatsApp"
                    }
                    onPress={() => void sendByChannel("whatsapp")}
                    disabled={busyAction !== null}
                  />
                  <Button
                    label={
                      busyAction === "email"
                        ? "Enviando..."
                        : "Enviar por Correo"
                    }
                    variant="secondary"
                    onPress={() => void sendByChannel("email")}
                    disabled={busyAction !== null}
                  />
                </View>
                {feedback ? (
                  <Text style={styles.feedbackText}>{feedback}</Text>
                ) : null}
              </View>

              <View style={styles.timeline}>
                <Text style={styles.infoLabel}>Linea de tiempo</Text>
                {detail.timeline.map((event) => (
                  <View
                    key={`${event.event}-${event.timestamp}`}
                    style={styles.timelineRow}
                  >
                    <View style={styles.timelineDot} />
                    <Text style={styles.timelineText}>{event.event}</Text>
                    <Text style={styles.timelineDate}>
                      {new Date(event.timestamp).toLocaleString()}
                    </Text>
                  </View>
                ))}
              </View>
            </ScrollView>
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
    backgroundColor: "rgba(15, 23, 42, 0.42)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalCard: {
    width: "100%",
    maxWidth: 900,
    maxHeight: "92%",
    overflow: "hidden",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  contentScroll: {
    flexGrow: 0,
  },
  contentContainer: {
    gap: 14,
    paddingRight: 4,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: "#e2e8f0",
    justifyContent: "center",
    alignItems: "center",
  },
  closeText: {
    color: "#0f172a",
    fontWeight: "800",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  infoBlock: {
    minWidth: 180,
    flex: 1,
    gap: 5,
  },
  stackSection: {
    gap: 6,
  },
  infoLabel: {
    color: "#64748b",
    fontSize: 12,
    fontWeight: "700",
  },
  infoValue: {
    color: "#0f172a",
    fontWeight: "700",
    lineHeight: 20,
    flexWrap: "wrap",
  },
  actionBlock: {
    gap: 8,
    paddingTop: 4,
  },
  actionRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  timeline: {
    gap: 10,
  },
  sendBlock: {
    gap: 8,
  },
  sendRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    alignItems: "center",
  },
  feedbackText: {
    color: "#16a34a",
    fontSize: 13,
    fontWeight: "700",
  },
  timelineRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flexWrap: "wrap",
  },
  timelineDot: {
    width: 9,
    height: 9,
    borderRadius: 999,
    backgroundColor: "#2563eb",
  },
  timelineText: {
    color: "#0f172a",
    fontWeight: "700",
    flexShrink: 1,
  },
  timelineDate: {
    color: "#64748b",
    fontSize: 12,
  },
});
