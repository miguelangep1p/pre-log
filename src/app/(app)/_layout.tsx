import { Redirect, Slot } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';

import { AppShell } from '@/components/app/shell';
import { useSession } from '@/providers/session-provider';

export default function ProtectedLayout() {
  const { status } = useSession();

  if (status === 'loading') {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator color="#2563eb" />
      </View>
    );
  }

  if (status !== 'authenticated') {
    return <Redirect href="/sign-in" />;
  }

  return (
    <AppShell>
      <Slot />
    </AppShell>
  );
}
