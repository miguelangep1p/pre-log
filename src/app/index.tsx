import { Redirect } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';

import { useSession } from '@/providers/session-provider';

export default function IndexScreen() {
  const { status } = useSession();

  if (status === 'loading') {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator color="#2563eb" />
      </View>
    );
  }

  return <Redirect href={status === 'authenticated' ? '/dashboard' : '/sign-in'} />;
}
