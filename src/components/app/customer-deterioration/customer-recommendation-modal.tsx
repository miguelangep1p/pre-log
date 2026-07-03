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
import {
  Badge,
  Button,
  Card,
  CardTitle,
  EmptyState,
  LoadingCard,
} from "@/components/app/ui";
import { useSession } from "@/providers/session-provider";
import { customerRecommendationService } from "@/services/customer-recommendation.service";
import { CustomerRetentionRecommendationResponse } from "@/types/contracts";

export function CustomerRecommendationModal({
  customerId,
  visible,
  onClose,
}: {
  customerId: string | null;
  visible: boolean;
  onClose: () => void;
}) {
  const { accessToken } = useSession();
  const [recommendation, setRecommendation] =
    useState<CustomerRetentionRecommendationResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      if (!visible || !customerId || !accessToken) {
        return;
      }

      setLoading(true);
      setError(null);
      setRecommendation(null);

      try {
        const next =
          await customerRecommendationService.getCustomerRecommendation(
            accessToken,
            customerId,
          );
        setRecommendation(next);
      } catch (loadError) {
        setError(
          loadError instanceof Error
            ? loadError.message
            : "No se pudo cargar la recomendacion del cliente",
        );
      } finally {
        setLoading(false);
      }
    }

    void load();
  }, [accessToken, customerId, visible]);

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
            <View style={styles.headerCopy}>
              <CardTitle>Recomendacion IA por cliente</CardTitle>
              {customerId ? (
                <Text style={styles.headerSubcopy}>Cliente: {customerId}</Text>
              ) : null}
            </View>
            <Pressable onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeText}>x</Text>
            </Pressable>
          </View>

          {loading ? <LoadingCard label="Generando recomendacion..." /> : null}
          {!loading && error ? (
            <EmptyState
              title="Recomendacion no disponible"
              description={error}
            />
          ) : null}

          {!loading && !error && recommendation ? (
            <ScrollView contentContainerStyle={styles.content}>
              <View style={styles.topGrid}>
                <View style={styles.heroBlock}>
                  <Text style={styles.clientName}>
                    {recommendation.clientName}
                  </Text>
                  <Text style={styles.metaText}>
                    Segmento: {recommendation.segment ?? "-"} · Generado:{" "}
                    {new Date(recommendation.generatedAt).toLocaleString()}
                  </Text>
                  <Text style={styles.summary}>{recommendation.summary}</Text>
                </View>

                <View style={styles.priorityPanel}>
                  <Text style={styles.label}>Prioridad de retencion</Text>
                  <RiskBadge riskLevel={recommendation.retentionPriority} />
                  {recommendation.riskPrediction.riskLevel ? (
                    <>
                      <Text style={styles.label}>Riesgo base del modelo</Text>
                      <RiskBadge
                        riskLevel={recommendation.riskPrediction.riskLevel}
                      />
                    </>
                  ) : null}
                  {recommendation.riskPrediction.probability !== null ? (
                    <>
                      <Text style={styles.label}>Probabilidad</Text>
                      <ProbabilityBar
                        value={recommendation.riskPrediction.probability}
                      />
                    </>
                  ) : null}
                </View>
              </View>

              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Acciones sugeridas</Text>
                {recommendation.recommendedActions.map((item, index) => (
                  <View key={`${item}-${index}`} style={styles.listRow}>
                    <View style={styles.listIndex}>
                      <Text style={styles.listIndexText}>{index + 1}</Text>
                    </View>
                    <Text style={styles.listText}>{item}</Text>
                  </View>
                ))}
              </View>

              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Foco de atencion</Text>
                <View style={styles.tagRow}>
                  {recommendation.serviceFocus.map((item) => (
                    <Badge key={item} label={item} tone="blue" />
                  ))}
                </View>
              </View>

              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Contexto del modelo</Text>
                <View style={styles.infoGrid}>
                  <Info
                    label="Factor principal"
                    value={recommendation.riskPrediction.mainFactor ?? "-"}
                  />
                  <Info
                    label="Recomendacion base"
                    value={
                      recommendation.riskPrediction.baseRecommendation ?? "-"
                    }
                  />
                  <Info
                    label="Pedidos"
                    value={recommendation.snapshot.totalOrders.toString()}
                  />
                  <Info
                    label="Pedidos con retraso"
                    value={`${recommendation.snapshot.delayedOrders} (${recommendation.snapshot.delayedOrdersPercentage}%)`}
                  />
                  <Info
                    label="Retrasos acumulados"
                    value={recommendation.snapshot.accumulatedDelays.toString()}
                  />
                  <Info
                    label="Dias entre compras"
                    value={formatNumber(
                      recommendation.snapshot.averageDaysBetweenOrders,
                    )}
                  />
                  <Info
                    label="Dias desde ultima orden"
                    value={formatNumber(
                      recommendation.snapshot.daysSinceLastOrder,
                    )}
                  />
                  <Info
                    label="Gap promedio de retraso"
                    value={formatNumber(
                      recommendation.snapshot.averageDelayGapDays,
                    )}
                  />
                </View>
              </View>

              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Pedidos recientes</Text>
                <View style={styles.ordersList}>
                  {recommendation.recentOrders.map((order) => (
                    <View key={order.orderId} style={styles.orderRow}>
                      <View style={styles.orderCopy}>
                        <Text style={styles.orderId}>{order.orderId}</Text>
                        <Text style={styles.orderMeta}>
                          {order.orderRegion ?? "Sin region"} ·{" "}
                          {order.shippingMode ?? "Sin envio"} ·{" "}
                          {order.orderDate ?? "Sin fecha"}
                        </Text>
                        <Text style={styles.orderMeta}>
                          Venta: {formatCurrency(order.sales)} · Margen:{" "}
                          {formatCurrency(order.orderProfitPerOrder)}
                        </Text>
                      </View>
                      <View style={styles.orderSide}>
                        <Badge
                          label={`Gap ${formatNumber(order.delayGapDays)}`}
                          tone={
                            order.delayGapDays !== null &&
                            order.delayGapDays > 0
                              ? "red"
                              : "green"
                          }
                        />
                        <Text style={styles.orderRiskText}>
                          Riesgo atraso: {order.lateDeliveryRisk ?? 0}
                        </Text>
                      </View>
                    </View>
                  ))}
                </View>
              </View>

              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Razonamiento</Text>
                <Text style={styles.rationale}>{recommendation.rationale}</Text>
              </View>

              <View style={styles.footer}>
                <Button label="Cerrar" variant="secondary" onPress={onClose} />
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
    <View style={styles.infoCard}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

function formatNumber(value: number | null) {
  return value === null ? "-" : value.toFixed(2);
}

function formatCurrency(value: number | null) {
  return value === null ? "-" : `$${value.toFixed(2)}`;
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
    maxWidth: 980,
    maxHeight: "92%",
    paddingBottom: 12,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
  },
  headerCopy: {
    flex: 1,
    gap: 4,
  },
  headerSubcopy: {
    color: "#64748b",
    fontSize: 13,
    fontWeight: "700",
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
  content: {
    gap: 18,
    paddingRight: 6,
  },
  topGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
    alignItems: "stretch",
  },
  heroBlock: {
    flex: 1.4,
    minWidth: 320,
    gap: 8,
  },
  clientName: {
    color: "#0f172a",
    fontSize: 24,
    fontWeight: "800",
  },
  metaText: {
    color: "#64748b",
    fontSize: 13,
    fontWeight: "700",
  },
  summary: {
    color: "#1e293b",
    fontSize: 15,
    lineHeight: 22,
  },
  priorityPanel: {
    flex: 1,
    minWidth: 240,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 18,
    padding: 16,
    gap: 10,
    backgroundColor: "#f8fafc",
  },
  section: {
    gap: 10,
  },
  sectionTitle: {
    color: "#0f172a",
    fontSize: 18,
    fontWeight: "800",
  },
  listRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  listIndex: {
    width: 24,
    height: 24,
    borderRadius: 999,
    backgroundColor: "#0f172a",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 1,
  },
  listIndexText: {
    color: "#ffffff",
    fontSize: 12,
    fontWeight: "800",
  },
  listText: {
    flex: 1,
    color: "#1e293b",
    lineHeight: 21,
  },
  tagRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  infoGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  infoCard: {
    minWidth: 200,
    flex: 1,
    gap: 5,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 16,
    padding: 14,
    backgroundColor: "#ffffff",
  },
  label: {
    color: "#64748b",
    fontSize: 12,
    fontWeight: "700",
  },
  infoValue: {
    color: "#0f172a",
    fontWeight: "700",
    lineHeight: 20,
  },
  ordersList: {
    gap: 10,
  },
  orderRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 12,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 16,
    padding: 14,
    backgroundColor: "#ffffff",
  },
  orderCopy: {
    flex: 1,
    minWidth: 220,
    gap: 4,
  },
  orderId: {
    color: "#0f172a",
    fontWeight: "800",
  },
  orderMeta: {
    color: "#64748b",
    fontSize: 12,
    lineHeight: 18,
  },
  orderSide: {
    alignItems: "flex-end",
    gap: 8,
  },
  orderRiskText: {
    color: "#475569",
    fontSize: 12,
    fontWeight: "700",
  },
  rationale: {
    color: "#1e293b",
    lineHeight: 22,
  },
  footer: {
    alignItems: "flex-end",
  },
});
