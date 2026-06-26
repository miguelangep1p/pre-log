import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button, Card, CardTitle } from '@/components/app/ui';
import {
  EMAIL_TEMPLATE_VARIABLES,
  renderEmailPreview,
} from '@/lib/alert-email-variables';
import { AlertEmailSettings } from '@/types/contracts';

export function EmailSettingsCard({
  settings,
  saving,
  onSave,
}: {
  settings: AlertEmailSettings | null;
  saving: boolean;
  onSave: (payload: Pick<AlertEmailSettings, 'subject' | 'body'>) => Promise<void>;
}) {
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!settings) return;
    setSubject(settings.subject);
    setBody(settings.body);
    setFeedback(null);
  }, [settings]);

  async function handleSave() {
    setFeedback(null);
    try {
      await onSave({ subject, body });
      setFeedback('Plantilla de correo guardada.');
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : 'No se pudo guardar la plantilla de correo.');
    }
  }

  if (!settings) {
    return null;
  }

  const subjectPreview = renderEmailPreview(subject);
  const bodyPreview = renderEmailPreview(body);

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <View style={styles.titleBlock}>
          <CardTitle>Correo electrónico</CardTitle>
          <Text style={styles.description}>
            Personaliza el asunto y el cuerpo del correo enviado desde la bitácora. WhatsApp usa la plantilla Meta
            aprobada por separado.
          </Text>
        </View>
        {settings.updatedAt ? (
          <Text style={styles.updatedAt}>Actualizado: {new Date(settings.updatedAt).toLocaleString()}</Text>
        ) : null}
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Asunto</Text>
        <TextInput value={subject} onChangeText={setSubject} style={styles.subjectInput} placeholder="Asunto del correo" />
        <Text style={styles.previewLabel}>Vista previa asunto</Text>
        <Text style={styles.previewText}>{subjectPreview}</Text>
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Cuerpo del mensaje</Text>
        <TextInput
          multiline
          value={body}
          onChangeText={setBody}
          style={styles.bodyInput}
          placeholder="Cuerpo del correo"
          placeholderTextColor="#64748b"
        />
        <Text style={styles.counter}>{body.length} caracteres</Text>
      </View>

      <View style={styles.variableRow}>
        {EMAIL_TEMPLATE_VARIABLES.map((variable) => (
          <Pressable
            key={variable}
            onPress={() => setBody((current) => `${current}${current ? ' ' : ''}${variable}`)}
            style={styles.variable}
          >
            <Text style={styles.variableText}>{variable}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.preview}>
        <Text style={styles.previewLabel}>Vista previa cuerpo</Text>
        <Text style={styles.previewText}>{bodyPreview}</Text>
      </View>

      <View style={styles.actions}>
        {feedback ? <Text style={styles.feedback}>{feedback}</Text> : null}
        <Button label={saving ? 'Guardando...' : 'Guardar correo'} onPress={() => void handleSave()} disabled={saving} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 14,
  },
  header: {
    gap: 8,
  },
  titleBlock: {
    gap: 6,
  },
  description: {
    color: '#64748b',
    lineHeight: 20,
  },
  updatedAt: {
    color: '#64748b',
    fontSize: 12,
  },
  field: {
    gap: 8,
  },
  label: {
    color: '#64748b',
    fontSize: 12,
    fontWeight: '700',
  },
  subjectInput: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 12,
    padding: 12,
    color: '#0f172a',
  },
  bodyInput: {
    minHeight: 140,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 12,
    padding: 12,
    color: '#0f172a',
    textAlignVertical: 'top',
  },
  counter: {
    color: '#64748b',
    fontSize: 12,
  },
  variableRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  variable: {
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  variableText: {
    color: '#334155',
    fontSize: 12,
    fontWeight: '700',
  },
  preview: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#f8fafc',
    gap: 6,
  },
  previewLabel: {
    color: '#0f172a',
    fontWeight: '800',
    fontSize: 12,
  },
  previewText: {
    color: '#475569',
    lineHeight: 20,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
  },
  feedback: {
    color: '#0369a1',
    fontSize: 12,
    fontWeight: '700',
    flex: 1,
  },
});
