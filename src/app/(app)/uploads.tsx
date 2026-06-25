import { useEffect, useMemo, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { Badge, Button, Card, CardTitle, DataTable, EmptyState, LoadingCard, PageHeader, PageScroll, StatCard } from '@/components/app/ui';
import { datasetsApi } from '@/api/datasets/client';
import { useSession } from '@/providers/session-provider';
import { DatasetMetadata, DatasetValidationResult, UploadManifestEntry } from '@/types/contracts';

const FILE_NAME_REGEX =
  /^(?<dataset>[a-z0-9_-]+)_(?<year>20\d{2})(?:-(?<month>0[1-9]|1[0-2]))?\.(?<ext>csv|xlsx)$/i;

function formatStorageLabel(entry: Pick<UploadManifestEntry, 'storageStatus' | 'storageKey'>): string {
  if (entry.storageStatus === 'stored') {
    return entry.storageKey ? `R2: ${entry.storageKey}` : 'Almacenado en R2';
  }
  if (entry.storageStatus === 'failed') {
    return 'Error en R2';
  }
  return '-';
}

export default function UploadsScreen() {
  const { accessToken } = useSession();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dataset, setDataset] = useState<DatasetMetadata | null>(null);
  const [uploads, setUploads] = useState<UploadManifestEntry[]>([]);
  const [result, setResult] = useState<DatasetValidationResult | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const filenameWarning = useMemo(() => {
    if (!selectedFile) {
      return null;
    }
    return FILE_NAME_REGEX.test(selectedFile.name)
      ? null
      : 'Expected a filename with date, for example dataset_2025.csv or dataset_2025-01.xlsx.';
  }, [selectedFile]);

  useEffect(() => {
    async function load() {
      if (!accessToken) {
        return;
      }

      setLoading(true);
      try {
        const [nextDataset, nextUploads] = await Promise.all([
          datasetsApi.current(accessToken),
          datasetsApi.uploads(accessToken),
        ]);
        setDataset(nextDataset.data);
        setUploads(nextUploads.data);
        setError(null);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : 'Failed to load uploads');
      } finally {
        setLoading(false);
      }
    }

    void load();
  }, [accessToken]);

  async function refresh() {
    if (!accessToken) {
      return;
    }

    const [nextDataset, nextUploads] = await Promise.all([
      datasetsApi.current(accessToken),
      datasetsApi.uploads(accessToken),
    ]);
    setDataset(nextDataset.data);
    setUploads(nextUploads.data);
  }

  async function submitUpload() {
    if (!accessToken || !selectedFile) {
      return;
    }

    setBusy(true);
    try {
      const nextResult = await datasetsApi.upload(accessToken, { file: selectedFile });
      setResult(nextResult.data);
      setError(null);
      await refresh();
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'Upload failed');
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <PageScroll>
        <LoadingCard label="Loading dataset information..." />
      </PageScroll>
    );
  }

  return (
    <PageScroll>
      <PageHeader
        eyebrow="Módulo 1"
        title="Dataset Uploads"
        description="Validate filenames, ingest CSV/Excel files, and consolidate all uploads into the global dataset."
      />

      {error && <EmptyState title="Upload issue" description={error} />}

      <View style={{ flexDirection: 'row', gap: 16, flexWrap: 'wrap' }}>
        <StatCard label="Current Rows" value={dataset ? dataset.rowCount.toLocaleString() : '0'} accent="#2563eb" detail="Merged" />
        <StatCard label="Total Uploads" value={dataset ? String(dataset.uploadCount) : '0'} accent="#7c3aed" detail="History" />
        <StatCard
          label="Late Delivery Coverage"
          value={`${dataset?.coverage.lateDelivery.percentage.toFixed(2) ?? '0'}%`}
          accent="#dc2626"
          detail="Module ready"
        />
      </View>

      <View style={{ flexDirection: 'row', gap: 16, flexWrap: 'wrap' }}>
        <Card style={styles.uploadPanel}>
          <CardTitle>Upload a dataset</CardTitle>
          <Text style={styles.helpText}>
            Accepted formats: CSV and XLSX. The frontend validates filename format before sending the file to the backend.
          </Text>
          {Platform.OS === 'web' ? (
            <View style={styles.uploadZone}>
              <Text style={styles.uploadZoneTitle}>Drag your dataset here</Text>
              <Text style={styles.uploadZoneSubtitle}>or choose a file from your computer</Text>
              <input
                ref={(node) => {
                  inputRef.current = node;
                }}
                accept=".csv,.xlsx"
                type="file"
                onChange={(event) => {
                  const file = event.target.files?.[0] ?? null;
                  setSelectedFile(file);
                }}
              />
              <Button
                label={busy ? 'Uploading...' : 'Send to backend'}
                onPress={submitUpload}
                disabled={!selectedFile || busy}
              />
            </View>
          ) : (
            <EmptyState
              title="Web-first uploader"
              description="This v1 upload UI is optimized for Expo web. Use the web target to upload files."
            />
          )}
          {selectedFile ? (
            <View style={styles.fileInfoRow}>
              <Badge label={selectedFile.name} tone="blue" />
            </View>
          ) : null}
          {filenameWarning && <Text style={styles.warning}>{filenameWarning}</Text>}
        </Card>

        <Card style={styles.rulesPanel}>
          <CardTitle>Upload rules</CardTitle>
          <Badge label="CSV / XLSX" tone="slate" />
          <Text style={styles.helpText}>Use filenames with dates, for example `dataset_2025.csv` or `dataset_2025-02.xlsx`.</Text>
          <Text style={styles.helpText}>The backend consolidates all uploads into one global dataset with UPSERT by `Order Id`.</Text>
          <Text style={styles.helpText}>Incoming null values do not overwrite existing non-null fields.</Text>
        </Card>
      </View>

      {result && (
        <Card>
          <CardTitle>Last validation result</CardTitle>
          <Text style={styles.helpText}>
            Accepted rows: {result.acceptedRows} / {result.totalRows} | Inserted: {result.insertedRows} |
            Updated: {result.updatedRows}
          </Text>
          <View style={styles.badgeRow}>
            <Badge
              label={`Late Delivery ${result.coverage.lateDelivery.percentage.toFixed(1)}%`}
              tone="red"
            />
            <Badge
              label={`Financial ${result.coverage.financialImpact.percentage.toFixed(1)}%`}
              tone="purple"
            />
            <Badge
              label={`Customer ${result.coverage.customerDeterioration.percentage.toFixed(1)}%`}
              tone="green"
            />
            {result.storageStatus === 'stored' ? (
              <Badge label="Almacenado en R2" tone="green" />
            ) : null}
          </View>
          {result.storageKey ? (
            <Text style={styles.helpText}>Storage key: {result.storageKey}</Text>
          ) : null}
          {result.warnings.map((warning) => (
            <Text key={warning} style={styles.warning}>
              {warning}
            </Text>
          ))}
          {result.errors.map((item) => (
            <Text key={item} style={styles.errorText}>
              {item}
            </Text>
          ))}
          <DataTable
            columns={['Column', 'Present']}
            rows={result.requiredColumns.map((item) => [item.column, item.present ? 'Yes' : 'No'])}
          />
          <CardTitle>Preview</CardTitle>
          <DataTable
            columns={['Order', 'Customer', 'Sales', 'Completeness', 'Late Delivery']}
            rows={result.previewRows.map((row) => [
              row.orderId,
              row.customerId ?? '-',
              row.sales?.toString() ?? '-',
              `${row.completeness}%`,
              row.availability.lateDelivery ? 'Available' : 'Missing fields',
            ])}
          />
        </Card>
      )}

      <Card>
        <CardTitle>Upload history</CardTitle>
        {uploads.length > 0 ? (
          <DataTable
            columns={['Filename', 'Period', 'Rows', 'Inserted', 'Updated', 'Storage', 'Uploaded By', 'At']}
            rows={uploads.map((item) => [
              item.filename,
              item.detectedPeriod ?? '-',
              item.acceptedRows.toString(),
              item.insertedRows.toString(),
              item.updatedRows.toString(),
              formatStorageLabel(item),
              item.uploadedBy,
              new Date(item.uploadedAt).toLocaleString(),
            ])}
          />
        ) : (
          <EmptyState title="No uploads yet" description="Upload a dataset to build the consolidated SILOC source." />
        )}
      </Card>
    </PageScroll>
  );
}

const styles = StyleSheet.create({
  helpText: {
    color: '#475569',
    lineHeight: 20,
  },
  uploadPanel: {
    flex: 1.4,
    minWidth: 320,
  },
  rulesPanel: {
    flex: 1,
    minWidth: 280,
  },
  uploadZone: {
    borderWidth: 2,
    borderColor: '#93c5fd',
    borderStyle: 'dashed',
    backgroundColor: '#eff6ff',
    borderRadius: 18,
    padding: 24,
    gap: 14,
    alignItems: 'center',
  },
  uploadZoneTitle: {
    color: '#0f172a',
    fontSize: 20,
    fontWeight: '700',
  },
  uploadZoneSubtitle: {
    color: '#475569',
    textAlign: 'center',
  },
  fileInfoRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  warning: {
    color: '#b45309',
    fontWeight: '600',
  },
  errorText: {
    color: '#b91c1c',
    fontWeight: '600',
  },
});
