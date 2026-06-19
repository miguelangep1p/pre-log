import { StyleSheet, Text, View } from 'react-native';

export function ProbabilityBar({ value }: { value: number }) {
  const percentage = Math.round(value * 100);
  const color = value >= 0.85 ? '#dc2626' : value >= 0.68 ? '#f97316' : value >= 0.42 ? '#f59e0b' : '#16a34a';

  return (
    <View style={styles.wrapper}>
      <View style={styles.track}>
        <View style={[styles.fill, { backgroundColor: color, width: `${percentage}%` }]} />
      </View>
      <Text style={styles.value}>{percentage}%</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    minWidth: 140,
    gap: 6,
  },
  track: {
    height: 10,
    borderRadius: 999,
    overflow: 'hidden',
    backgroundColor: '#e2e8f0',
  },
  fill: {
    height: 10,
    borderRadius: 999,
  },
  value: {
    color: '#0f172a',
    fontSize: 12,
    fontWeight: '700',
  },
});
