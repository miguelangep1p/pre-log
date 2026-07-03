import { PropsWithChildren } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  View,
  ViewStyle,
} from "react-native";

export function PageScroll({ children }: PropsWithChildren) {
  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.pageContent}>
      <View style={styles.pageInner}>{children}</View>
    </ScrollView>
  );
}

export function PageHeader({
  title,
  description,
  actions,
  eyebrow,
}: {
  title: string;
  description: string;
  actions?: React.ReactNode;
  eyebrow?: string;
}) {
  return (
    <View style={styles.header}>
      <View style={styles.headerText}>
        {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
        <Text style={styles.pageTitle}>{title}</Text>
        <Text style={styles.pageDescription}>{description}</Text>
      </View>
      {actions}
    </View>
  );
}

export function Card({
  children,
  style,
}: PropsWithChildren<{ style?: StyleProp<ViewStyle> }>) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function CardTitle({ children }: PropsWithChildren) {
  return <Text style={styles.cardTitle}>{children}</Text>;
}

export function Badge({
  label,
  tone = "slate",
}: {
  label: string;
  tone?: "slate" | "blue" | "green" | "amber" | "red" | "purple";
}) {
  const toneStyle =
    tone === "blue"
      ? styles.badgeBlue
      : tone === "green"
        ? styles.badgeGreen
        : tone === "amber"
          ? styles.badgeAmber
          : tone === "red"
            ? styles.badgeRed
            : tone === "purple"
              ? styles.badgePurple
              : styles.badgeSlate;

  return (
    <View style={[styles.badge, toneStyle]}>
      <Text style={styles.badgeText}>{label}</Text>
    </View>
  );
}

export function StatCard({
  label,
  value,
  accent,
  detail,
}: {
  label: string;
  value: string;
  accent: string;
  detail?: string;
}) {
  return (
    <Card style={[styles.statCard, { borderColor: `${accent}22` }]}>
      <View style={styles.statTopRow}>
        <View
          style={[styles.statIconBlock, { backgroundColor: `${accent}18` }]}
        >
          <View style={[styles.statIconDot, { backgroundColor: accent }]} />
        </View>
        {detail ? (
          <Text style={[styles.statDetail, { color: accent }]}>{detail}</Text>
        ) : null}
      </View>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </Card>
  );
}

export function Button({
  label,
  onPress,
  disabled,
  variant = "primary",
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  variant?: "primary" | "secondary" | "danger";
}) {
  const variantStyle =
    variant === "secondary"
      ? styles.buttonSecondary
      : variant === "danger"
        ? styles.buttonDanger
        : styles.buttonPrimary;

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        variantStyle,
        disabled && styles.buttonDisabled,
        pressed && !disabled && styles.buttonPressed,
      ]}
    >
      <Text style={styles.buttonLabel}>{label}</Text>
    </Pressable>
  );
}

export function FilterPill({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.filterPill,
        active ? styles.filterPillActive : styles.filterPillIdle,
      ]}
    >
      <Text
        style={[styles.filterPillText, active && styles.filterPillTextActive]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export function InlineInput({
  value,
  onChangeText,
  placeholder,
  width,
}: {
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  width?: number;
}) {
  return (
    <TextInput
      placeholder={placeholder}
      placeholderTextColor="#6b7280"
      value={value}
      onChangeText={onChangeText}
      style={[styles.input, width ? { width } : null]}
    />
  );
}

export function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <Card style={styles.emptyState}>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyDescription}>{description}</Text>
    </Card>
  );
}

export function LoadingCard({
  label = "Cargando datos...",
}: {
  label?: string;
}) {
  return (
    <Card style={styles.loadingCard}>
      <ActivityIndicator color="#2563eb" />
      <Text style={styles.loadingLabel}>{label}</Text>
    </Card>
  );
}

export function MetricBarList({
  items,
  color,
  formatValue,
}: {
  items: Array<{ label: string; value: number }>;
  color: string;
  formatValue: (value: number) => string;
}) {
  const maxValue = Math.max(...items.map((item) => item.value), 1);

  return (
    <View style={styles.barList}>
      {items.map((item) => (
        <View key={item.label} style={styles.barRow}>
          <View style={styles.barRowText}>
            <Text style={styles.barLabel}>{item.label}</Text>
            <Text style={styles.barValue}>{formatValue(item.value)}</Text>
          </View>
          <View style={styles.barTrack}>
            <View
              style={[
                styles.barFill,
                {
                  backgroundColor: color,
                  width: `${(item.value / maxValue) * 100}%`,
                },
              ]}
            />
          </View>
        </View>
      ))}
    </View>
  );
}

export function DataTable({
  columns,
  rows,
  rowBackgrounds,
}: {
  columns: string[];
  rows: React.ReactNode[][];
  rowBackgrounds?: Array<string | undefined>;
}) {
  return (
    <ScrollView horizontal contentContainerStyle={styles.tableScrollContent}>
      <View style={styles.table}>
        <View style={styles.tableHeader}>
          {columns.map((column) => (
            <Text
              key={column}
              style={[styles.tableCell, styles.tableHeaderCell]}
            >
              {column}
            </Text>
          ))}
        </View>
        {rows.map((row, rowIndex) => (
          <View
            key={`row-${rowIndex}`}
            style={[
              styles.tableRow,
              rowIndex % 2 === 1 && styles.tableRowAlternate,
              rowBackgrounds?.[rowIndex]
                ? { backgroundColor: rowBackgrounds[rowIndex] }
                : null,
            ]}
          >
            {row.map((cell, cellIndex) => (
              <View
                key={`cell-${rowIndex}-${cellIndex}`}
                style={styles.tableCell}
              >
                {typeof cell === "string" || typeof cell === "number" ? (
                  <Text style={styles.tableText}>{cell}</Text>
                ) : (
                  cell
                )}
              </View>
            ))}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  pageContent: {
    padding: 24,
  },
  pageInner: {
    width: "100%",
    maxWidth: 1320,
    alignSelf: "center",
    gap: 20,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
    flexWrap: "wrap",
  },
  headerText: {
    gap: 6,
    maxWidth: 720,
  },
  eyebrow: {
    color: "#2563eb",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  pageTitle: {
    fontSize: 32,
    fontWeight: "800",
    color: "#0f172a",
  },
  pageDescription: {
    fontSize: 14,
    color: "#475569",
  },
  card: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 22,
    padding: 20,
    gap: 12,
    shadowColor: "#0f172a",
    shadowOpacity: 0.07,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 2,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0f172a",
  },
  statCard: {
    minWidth: 180,
    flex: 1,
  },
  statTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  statIconBlock: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  statIconDot: {
    width: 14,
    height: 14,
    borderRadius: 999,
  },
  statDetail: {
    fontWeight: "700",
    fontSize: 12,
  },
  statLabel: {
    fontSize: 13,
    color: "#475569",
  },
  statValue: {
    fontSize: 30,
    fontWeight: "700",
    color: "#0f172a",
  },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 12,
  },
  buttonPrimary: {
    backgroundColor: "#2563eb",
  },
  buttonSecondary: {
    backgroundColor: "#e2e8f0",
  },
  buttonDanger: {
    backgroundColor: "#dc2626",
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonPressed: {
    opacity: 0.82,
  },
  buttonLabel: {
    color: "#ffffff",
    fontWeight: "700",
  },
  filterPill: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
  },
  filterPillActive: {
    backgroundColor: "#dbeafe",
    borderColor: "#60a5fa",
  },
  filterPillIdle: {
    backgroundColor: "#f8fafc",
    borderColor: "#cbd5e1",
  },
  filterPillText: {
    color: "#1f2937",
    fontSize: 13,
  },
  filterPillTextActive: {
    fontWeight: "700",
    color: "#1d4ed8",
  },
  input: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    backgroundColor: "#ffffff",
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    color: "#0f172a",
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 36,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0f172a",
  },
  emptyDescription: {
    color: "#475569",
    textAlign: "center",
    maxWidth: 480,
  },
  loadingCard: {
    alignItems: "center",
    paddingVertical: 32,
  },
  loadingLabel: {
    color: "#475569",
  },
  barList: {
    gap: 12,
  },
  barRow: {
    gap: 8,
  },
  barRowText: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  barLabel: {
    color: "#1f2937",
    fontWeight: "600",
    flex: 1,
  },
  barValue: {
    color: "#0f172a",
    fontWeight: "700",
  },
  barTrack: {
    height: 10,
    backgroundColor: "#e5e7eb",
    borderRadius: 999,
    overflow: "hidden",
  },
  barFill: {
    height: 10,
    borderRadius: 999,
  },
  tableScrollContent: {
    flexGrow: 1,
  },
  table: {
    width: "100%",
    minWidth: "100%",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 18,
    overflow: "hidden",
    backgroundColor: "#ffffff",
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#f8fafc",
  },
  tableRow: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: "#e2e8f0",
  },
  tableRowAlternate: {
    backgroundColor: "#fcfdff",
  },
  tableCell: {
    flex: 1,
    minWidth: 120,
    paddingVertical: 12,
    paddingHorizontal: 12,
    justifyContent: "center",
  },
  tableHeaderCell: {
    fontWeight: "700",
    color: "#0f172a",
  },
  tableText: {
    color: "#1f2937",
    fontSize: 13,
  },
  badge: {
    alignSelf: "flex-start",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
    borderWidth: 1,
  },
  badgeSlate: {
    backgroundColor: "#f1f5f9",
    borderColor: "#cbd5e1",
  },
  badgeBlue: {
    backgroundColor: "#dbeafe",
    borderColor: "#93c5fd",
  },
  badgeGreen: {
    backgroundColor: "#dcfce7",
    borderColor: "#86efac",
  },
  badgeAmber: {
    backgroundColor: "#fef3c7",
    borderColor: "#fcd34d",
  },
  badgeRed: {
    backgroundColor: "#fee2e2",
    borderColor: "#fca5a5",
  },
  badgePurple: {
    backgroundColor: "#ede9fe",
    borderColor: "#c4b5fd",
  },
  badgeText: {
    color: "#0f172a",
    fontSize: 12,
    fontWeight: "700",
  },
});
