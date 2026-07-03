import { useEffect, useMemo, useRef, useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';

import { datasetsApi } from '@/api/datasets/client';
import { Badge, Button, Card, CardTitle, DataTable, EmptyState, LoadingCard, PageHeader, PageScroll, StatCard } from '@/components/app/ui';
import { useAutoRefresh } from '@/hooks/use-auto-refresh';
import { clearAnalyticsSessionCache } from '@/lib/analytics-session-cache';
import { useSession } from '@/providers/session-provider';
import { DatasetMetadata, DatasetValidationResult, UploadManifestEntry } from '@/types/contracts';

const AUTO_REFRESH_MS = 15000;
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
      : 'Se espera un nombre con fecha, por ejemplo dataset_2025.csv o dataset_2025-01.xlsx.';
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
        setError(loadError instanceof Error ? loadError.message : 'No se pudieron cargar las cargas');
      } finally {
        setLoading(false);
      }
    }

    void load();
  }, [accessToken]);

  async function refresh(showError = false) {
    if (!accessToken) {
      return;
    }

    try {
      const [nextDataset, nextUploads] = await Promise.all([
        datasetsApi.current(accessToken),
        datasetsApi.uploads(accessToken),
      ]);
      setDataset(nextDataset.data);
      setUploads(nextUploads.data);
      setError(null);
    } catch (loadError) {
      if (showError || !dataset) {
        setError(loadError instanceof Error ? loadError.message : 'No se pudieron cargar las cargas');
      }
    }
  }

  useAutoRefresh(() => refresh(false), AUTO_REFRESH_MS, Boolean(accessToken));

  async function submitUpload() {
    if (!accessToken || !selectedFile) {
      return;
    }

    setBusy(true);
    try {
      const nextResult = await datasetsApi.upload(accessToken, { file: selectedFile });
      setResult(nextResult.data);
      setError(null);
      clearAnalyticsSessionCache();
      await refresh(true);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'Error al subir el archivo');
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <PageScroll>
        <LoadingCard label="Cargando informacion del dataset..." />
      </PageScroll>
    );
  }

  return (
    <PageScroll>
      <PageHeader
        eyebrow="Modulo 1"
        title="Carga de datos"
        description="Valida nombres de archivo, ingiere CSV/Excel y consolida todas las cargas en el dataset global."
      />

      {error && <EmptyState title="Problema con la carga" description={error} />}

      <View style={{ flexDirection: 'row', gap: 16, flexWrap: 'wrap' }}>
        <StatCard label="Filas actuales" value={dataset ? dataset.rowCount.toLocaleString() : '0'} accent="#2563eb" detail="Consolidado" />
        <StatCard label="Cargas totales" value={dataset ? String(dataset.uploadCount) : '0'} accent="#7c3aed" detail="Historial" />
        <StatCard
          label="Cobertura entrega tardia"
          value={`${dataset?.coverage.lateDelivery.percentage.toFixed(2) ?? '0'}%`}
          accent="#dc2626"
          detail="Modulo listo"
        />
      </View>

      <View style={{ flexDirection: 'row', gap: 16, flexWrap: 'wrap' }}>
        <Card style={styles.uploadPanel}>
          <CardTitle>Subir dataset</CardTitle>
          <Text style={styles.helpText}>
            Formatos aceptados: CSV y XLSX. El frontend valida el nombre del archivo antes de enviarlo al backend.
          </Text>
          {Platform.OS === 'web' ? (
            <View style={styles.uploadZone}>
              <Text style={styles.uploadZoneTitle}>Arrastra tu dataset aqui</Text>
              <Text style={styles.uploadZoneSubtitle}>o elige un archivo desde tu equipo</Text>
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
                label={busy ? 'Subiendo...' : 'Enviar al backend'}
                onPress={() => void submitUpload()}
                disabled={!selectedFile || busy}
              />
            </View>
          ) : (
            <EmptyState
              title="Carga solo en web"
              description="Esta interfaz de carga esta optimizada para Expo web. Usa el target web para subir archivos."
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
          <CardTitle>Reglas de carga</CardTitle>
          <Badge label="CSV / XLSX" tone="slate" />
          <Text style={styles.helpText}>Usa nombres con fecha, por ejemplo `dataset_2025.csv` o `dataset_2025-02.xlsx`.</Text>
          <Text style={styles.helpText}>El backend consolida todas las cargas en un dataset global con UPSERT por `Order Id`.</Text>
          <Text style={styles.helpText}>Los valores nulos entrantes no sobrescriben campos existentes con datos.</Text>
        </Card>
      </View>

      {result && (
        <Card>
          <CardTitle>Ultimo resultado de validacion</CardTitle>
          <Text style={styles.helpText}>
            Filas aceptadas: {result.acceptedRows} / {result.totalRows} | Insertadas: {result.insertedRows} |
            Actualizadas: {result.updatedRows}
          </Text>
          <View style={styles.badgeRow}>
            <Badge label={`Entrega tardia ${result.coverage.lateDelivery.percentage.toFixed(1)}%`} tone="red" />
            <Badge label={`Finanzas ${result.coverage.financialImpact.percentage.toFixed(1)}%`} tone="purple" />
            <Badge label={`Clientes ${result.coverage.customerDeterioration.percentage.toFixed(1)}%`} tone="green" />
            {result.storageStatus === 'stored' ? <Badge label="Almacenado en R2" tone="green" /> : null}
          </View>
          {result.storageKey ? <Text style={styles.helpText}>Clave de almacenamiento: {result.storageKey}</Text> : null}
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
            columns={['Columna', 'Presente']}
            rows={result.requiredColumns.map((item) => [item.column, item.present ? 'Si' : 'No'])}
          />
          <CardTitle>Vista previa</CardTitle>
          <DataTable
            columns={['Pedido', 'Cliente', 'Ventas', 'Completitud', 'Entrega tardia']}
            rows={result.previewRows.map((row) => [
              row.orderId,
              row.customerId ?? '-',
              row.sales?.toString() ?? '-',
              `${row.completeness}%`,
              row.availability.lateDelivery ? 'Disponible' : 'Campos faltantes',
            ])}
          />
        </Card>
      )}

      <Card>
        <CardTitle>Historial de cargas</CardTitle>
        {uploads.length > 0 ? (
          <DataTable
            columns={['Archivo', 'Periodo', 'Filas', 'Insertadas', 'Actualizadas', 'Almacen', 'Subido por', 'Fecha']}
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
          <EmptyState title="Sin cargas aun" description="Sube un dataset para construir la fuente consolidada de SILOC." />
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
