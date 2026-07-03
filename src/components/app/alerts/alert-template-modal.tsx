import { useEffect, useState } from "react";
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { Button, Card, CardTitle } from "@/components/app/ui";
import { AlertConfig } from "@/types/contracts";

const PREVIEW_VALUES: Record<string, string> = {
  "{{codigo_alerta}}": "M2-003",
  "{{tipo_alerta}}": "Acumulacion de retrasos por pedido o zona",
  "{{modulo}}": "Riesgo de entrega",
  "{{cliente}}": "19468",
  "{{pedido}}": "ORD-9842",
  "{{nivel_riesgo}}": "critical",
  "{{probabilidad}}": "91",
  "{{modelo}}": "late-delivery-rf",
  "{{estado_envio}}": "pendiente",
  "{{estado_operacion}}": "nueva",
  "{{fecha_estimada}}": "2026-06-24",
  "{{dias_retraso}}": "5",
  "{{factor_principal}}": "retraso acumulado",
  "{{recomendacion}}": "Escalar seguimiento operativo.",
};

export function AlertTemplateModal({
  config,
  visible,
  onClose,
  onSave,
}: {
  config: AlertConfig | null;
  visible: boolean;
  onClose: () => void;
  onSave: (body: string) => void;
}) {
  const [body, setBody] = useState("");

  useEffect(() => {
    setBody(config?.template.body ?? "");
  }, [config]);

  const preview = Object.entries(PREVIEW_VALUES).reduce(
    (message, [variable, value]) => message.replaceAll(variable, value),
    body,
  );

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
            <CardTitle>
              {config ? `Plantilla: ${config.alertType}` : "Plantilla"}
            </CardTitle>
            <Pressable onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeText}>x</Text>
            </Pressable>
          </View>
          <TextInput
            multiline
            value={body}
            onChangeText={setBody}
            style={styles.editor}
            placeholder="Mensaje de alerta"
            placeholderTextColor="#64748b"
          />
          <Text style={styles.counter}>{body.length} caracteres</Text>
          <View style={styles.variableRow}>
            {config?.template.variables.map((variable) => (
              <Pressable
                key={variable}
                onPress={() => setBody((current) => `${current} ${variable}`)}
                style={styles.variable}
              >
                <Text style={styles.variableText}>{variable}</Text>
              </Pressable>
            ))}
          </View>
          <View style={styles.preview}>
            <Text style={styles.previewTitle}>Vista previa</Text>
            <Text style={styles.previewText}>{preview}</Text>
          </View>
          <View style={styles.actions}>
            <Button label="Cancelar" variant="secondary" onPress={onClose} />
            <Button label="Guardar" onPress={() => onSave(body)} />
          </View>
        </Card>
      </View>
    </Modal>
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
    maxWidth: 760,
    maxHeight: "92%",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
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
  editor: {
    minHeight: 132,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 12,
    padding: 12,
    color: "#0f172a",
    textAlignVertical: "top",
  },
  counter: {
    color: "#64748b",
    fontSize: 12,
  },
  variableRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  variable: {
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: "#f1f5f9",
    borderWidth: 1,
    borderColor: "#cbd5e1",
  },
  variableText: {
    color: "#334155",
    fontSize: 12,
    fontWeight: "700",
  },
  preview: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#f8fafc",
    gap: 6,
  },
  previewTitle: {
    color: "#0f172a",
    fontWeight: "800",
  },
  previewText: {
    color: "#475569",
    lineHeight: 20,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
    flexWrap: "wrap",
  },
});
