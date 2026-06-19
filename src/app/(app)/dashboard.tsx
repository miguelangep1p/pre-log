import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { PredictivePrioritizationCard } from '@/components/app/prediction/predictive-prioritization-card';
import { Card, CardTitle, EmptyState, LoadingCard, MetricBarList, PageHeader, PageScroll, StatCard } from '@/components/app/ui';
import { analyticsApi } from '@/api/analytics/client';
import { datasetsApi } from '@/api/datasets/client';
import { useSession } from '@/providers/session-provider';
import { predictivePrioritizationService } from '@/services/predictive-prioritization.service';
import { DashboardResponse, DatasetMetadata, PredictionResult } from '@/types/contracts';

export default function DashboardScreen() {
  const { accessToken } = useSession();
  const [dashboard, setDashboard] = useState<DashboardResponse | null>(null);
  const [dataset, setDataset] = useState<DatasetMetadata | null>(null);
  const [priorities, setPriorities] = useState<PredictionResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!accessToken) {
        return;
      }

      setLoading(true);
      try {
        const [nextDashboard, nextDataset, nextPriorities] = await Promise.all([
          analyticsApi.dashboard(accessToken),
          datasetsApi.current(accessToken),
          predictivePrioritizationService.getPrioritization(accessToken),
        ]);
        setDashboard(nextDashboard.data);
        setDataset(nextDataset.data);
        setPriorities(nextPriorities);
        setError(null);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : 'Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    }

    void load();
  }, [accessToken]);

  if (loading) {
    return (
      <PageScroll>
        <LoadingCard label="Loading dashboard..." />
      </PageScroll>
    );
  }

  if (error || !dashboard || !dataset) {
    return (
      <PageScroll>
        <EmptyState title="Dashboard unavailable" description={error ?? 'Missing dashboard data'} />
      </PageScroll>
    );
  }

  return (
    <PageScroll>
      <PageHeader
        eyebrow="Visión general"
        title="Global Dashboard"
        description="Real-time overview of the consolidated SILOC dataset."
      />

      <View style={{ flexDirection: 'row', gap: 16, flexWrap: 'wrap' }}>
        <StatCard label="Consolidated Orders" value={dataset.rowCount.toLocaleString()} accent="#2563eb" detail="Dataset" />
        <StatCard label="Total Revenue" value={`$${dashboard.summary.totalRevenue.toLocaleString(undefined, { maximumFractionDigits: 0 })}`} accent="#16a34a" detail="Live" />
        <StatCard label="On-Time Rate" value={`${dashboard.summary.onTimeRate}%`} accent="#f59e0b" detail="SLA" />
        <StatCard label="Uploads" value={dataset.uploadCount.toString()} accent="#7c3aed" detail="History" />
      </View>

      <View style={{ flexDirection: 'row', gap: 16, flexWrap: 'wrap' }}>
        <Card style={[styles.heroCard, { flex: 1.35, minWidth: 320 }]}>
          <View style={styles.heroHeader}>
            <View>
              <CardTitle>Market Command Center</CardTitle>
              <Text style={styles.heroText}>
                Consolidated revenue distribution and operational readiness across the active SILOC dataset.
              </Text>
            </View>
            <View style={styles.heroBadge}>
              <Text style={styles.heroBadgeText}>Live dataset</Text>
            </View>
          </View>
          <View style={styles.marketStage}>
            <View style={styles.marketOrb}>
              <View style={styles.marketOrbInner}>
                <Text style={styles.marketOrbTitle}>Revenue</Text>
                <Text style={styles.marketOrbValue}>
                  ${(dashboard.summary.totalRevenue / 1000000).toFixed(1)}M
                </Text>
              </View>
            </View>
            <View style={styles.marketLegend}>
              {dashboard.marketBreakdown.slice(0, 5).map((item, index) => (
                <View key={item.label} style={styles.marketLegendRow}>
                  <View
                    style={[
                      styles.marketDot,
                      { backgroundColor: ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'][index % 5] },
                    ]}
                  />
                  <Text style={styles.marketLabel}>{item.label}</Text>
                  <Text style={styles.marketValue}>
                    ${(item.value / 1000000).toFixed(1)}M
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </Card>

        <Card style={{ flex: 1, minWidth: 280 }}>
          <CardTitle>Coverage by Module</CardTitle>
          <MetricBarList
            items={[
              { label: 'Late Delivery', value: dataset.coverage.lateDelivery.percentage },
              { label: 'Financial Impact', value: dataset.coverage.financialImpact.percentage },
              {
                label: 'Customer Deterioration',
                value: dataset.coverage.customerDeterioration.percentage,
              },
            ]}
            color="#2563eb"
            formatValue={(value) => `${value.toFixed(2)}%`}
          />
        </Card>

        <Card style={{ flex: 1, minWidth: 280 }}>
          <CardTitle>Top Markets by Revenue</CardTitle>
          {dashboard.marketBreakdown.length > 0 ? (
            <MetricBarList
              items={dashboard.marketBreakdown}
              color="#0891b2"
              formatValue={(value) =>
                `$${value.toLocaleString(undefined, { maximumFractionDigits: 0 })}`
              }
            />
          ) : (
            <EmptyState title="No market data" description="Upload a valid dataset to populate this view." />
          )}
        </Card>
      </View>

      <View style={{ flexDirection: 'row', gap: 16, flexWrap: 'wrap' }}>
        <Card style={{ flex: 1, minWidth: 280 }}>
          <CardTitle>Regions</CardTitle>
          <MetricBarList
            items={dashboard.regionBreakdown}
            color="#9333ea"
            formatValue={(value) => `$${value.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
          />
        </Card>

        <Card style={{ flex: 1, minWidth: 280 }}>
          <CardTitle>Categories</CardTitle>
          <MetricBarList
            items={dashboard.categoryBreakdown}
            color="#ea580c"
            formatValue={(value) => `$${value.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
          />
        </Card>
      </View>

      <View style={{ flexDirection: 'row', gap: 16, flexWrap: 'wrap' }}>
        <PredictivePrioritizationCard items={priorities} />

        <Card style={{ flex: 1, minWidth: 300 }}>
          <CardTitle>Top Markets by Revenue</CardTitle>
          {dashboard.marketBreakdown.slice(0, 5).map((market, index) => (
            <View key={market.label} style={styles.rankRow}>
              <View style={styles.rankBadge}>
                <Text style={styles.rankBadgeText}>{index + 1}</Text>
              </View>
              <View style={styles.rankCopy}>
                <Text style={styles.rankLabel}>{market.label}</Text>
                <Text style={styles.rankSubcopy}>Revenue concentration</Text>
              </View>
              <Text style={styles.rankValue}>
                ${(market.value / 1000000).toFixed(1)}M
              </Text>
            </View>
          ))}
        </Card>

        <Card style={{ flex: 1, minWidth: 300 }}>
          <CardTitle>Operational Snapshot</CardTitle>
          <View style={styles.snapshotRow}>
            <Text style={styles.snapshotLabel}>Late Orders</Text>
            <Text style={styles.snapshotValue}>{dashboard.summary.lateOrders}</Text>
          </View>
          <View style={styles.snapshotRow}>
            <Text style={styles.snapshotLabel}>On-Time Rate</Text>
            <Text style={styles.snapshotValue}>{dashboard.summary.onTimeRate}%</Text>
          </View>
          <View style={styles.snapshotRow}>
            <Text style={styles.snapshotLabel}>Rows Ready for Finance</Text>
            <Text style={styles.snapshotValue}>
              {dataset.coverage.financialImpact.eligible}/{dataset.coverage.financialImpact.total}
            </Text>
          </View>
          <View style={styles.snapshotRow}>
            <Text style={styles.snapshotLabel}>Rows Ready for Customer</Text>
            <Text style={styles.snapshotValue}>
              {dataset.coverage.customerDeterioration.eligible}/{dataset.coverage.customerDeterioration.total}
            </Text>
          </View>
        </Card>
      </View>
    </PageScroll>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    backgroundColor: '#ffffff',
  },
  heroHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
    flexWrap: 'wrap',
  },
  heroText: {
    color: '#475569',
    maxWidth: 420,
    lineHeight: 20,
  },
  heroBadge: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: '#dbeafe',
  },
  heroBadgeText: {
    color: '#1d4ed8',
    fontWeight: '700',
    fontSize: 12,
  },
  marketStage: {
    flexDirection: 'row',
    gap: 20,
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  marketOrb: {
    width: 260,
    height: 260,
    borderRadius: 999,
    backgroundColor: '#0f172a',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#0f172a',
    shadowOpacity: 0.25,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
  },
  marketOrbInner: {
    width: 176,
    height: 176,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(37,99,235,0.18)',
    padding: 16,
  },
  marketOrbTitle: {
    color: '#cbd5e1',
    fontSize: 14,
    marginBottom: 6,
  },
  marketOrbValue: {
    color: '#ffffff',
    fontSize: 32,
    fontWeight: '800',
  },
  marketLegend: {
    flex: 1,
    minWidth: 240,
    gap: 12,
  },
  marketLegendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 14,
    backgroundColor: '#f8fafc',
  },
  marketDot: {
    width: 12,
    height: 12,
    borderRadius: 999,
  },
  marketLabel: {
    flex: 1,
    color: '#1f2937',
    fontWeight: '600',
  },
  marketValue: {
    color: '#0f172a',
    fontWeight: '700',
  },
  rankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  rankBadge: {
    width: 34,
    height: 34,
    borderRadius: 999,
    backgroundColor: '#e2e8f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  rankBadgeText: {
    color: '#334155',
    fontWeight: '800',
  },
  rankCopy: {
    flex: 1,
    gap: 2,
  },
  rankLabel: {
    color: '#0f172a',
    fontWeight: '700',
  },
  rankSubcopy: {
    color: '#64748b',
    fontSize: 12,
  },
  rankValue: {
    color: '#0f172a',
    fontWeight: '700',
  },
  snapshotRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  snapshotLabel: {
    color: '#475569',
  },
  snapshotValue: {
    color: '#0f172a',
    fontWeight: '800',
  },
});
