import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Redirect } from 'expo-router';

import { appConfig } from '@/lib/config';
import { Badge, Button, Card } from '@/components/app/ui';
import { exchangeAuthorizationCode, useSession } from '@/providers/session-provider';

WebBrowser.maybeCompleteAuthSession();

export default function SignInScreen() {
  const { status, completeSignIn, error } = useSession();
  const [busy, setBusy] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const discovery = AuthSession.useAutoDiscovery(appConfig.keycloakIssuer);
  const redirectUri = AuthSession.makeRedirectUri({ path: 'sign-in' });

<<<<<<< HEAD
  const [request, response, promptAsync] = AuthSession.useAuthRequest(
    {
=======
  const socialProviders = useMemo(
    () => appConfig.socialProviders.map((alias) => PROVIDER_PRESENTATIONS[alias]),
    [],
  );

  async function startSignIn(providerAlias?: SocialProviderAlias) {
    if (!discovery?.authorizationEndpoint || !discovery.tokenEndpoint) {
      setLoginError('El servicio de autenticación de Keycloak aún no está disponible.');
      return;
    }

    setBusyProvider(providerAlias ?? 'keycloak');
    setLoginError(null);

    const request = new AuthSession.AuthRequest({
>>>>>>> 1962fcc1ce574d202e802c0fb17b0b4cff780720
      clientId: appConfig.keycloakClientId,
      redirectUri,
      responseType: AuthSession.ResponseType.Code,
      usePKCE: true,
      scopes: ['openid', 'profile', 'email'],
    },
    discovery,
  );

  useEffect(() => {
    async function handleResponse() {
      if (!response || response.type !== 'success' || !discovery?.tokenEndpoint || !request?.codeVerifier) {
        return;
      }

<<<<<<< HEAD
      setBusy(true);
      try {
        const accessToken = await exchangeAuthorizationCode({
          code: response.params.code,
          redirectUri,
          codeVerifier: request.codeVerifier,
          clientId: appConfig.keycloakClientId,
          discovery: { tokenEndpoint: discovery.tokenEndpoint },
        });

        await completeSignIn(accessToken);
      } catch (signInError) {
        setLoginError(signInError instanceof Error ? signInError.message : 'Authentication failed');
      } finally {
        setBusy(false);
      }
=======
      if (response.type === 'error') {
        throw new Error(response.error?.description ?? response.error?.message ?? 'Error de autenticación');
      }

      if (response.type !== 'success') {
        throw new Error('La autenticación se interrumpió antes de completarse.');
      }

      if (!request.codeVerifier) {
        throw new Error('No se generó el verificador PKCE para la solicitud de autenticación.');
      }

      const tokenResponse = await exchangeAuthorizationCode({
        code: response.params.code,
        redirectUri,
        codeVerifier: request.codeVerifier,
        clientId: appConfig.keycloakClientId,
        discovery: { tokenEndpoint: discovery.tokenEndpoint },
      });

      await completeSignIn(tokenResponse);
    } catch (signInError) {
      setLoginError(signInError instanceof Error ? signInError.message : 'Error de autenticación');
    } finally {
      setBusyProvider(null);
>>>>>>> 1962fcc1ce574d202e802c0fb17b0b4cff780720
    }

    void handleResponse();
  }, [completeSignIn, discovery, redirectUri, request, response]);

  if (status === 'authenticated') {
    return <Redirect href="/dashboard" />;
  }

  return (
    <View style={styles.page}>
      <View style={styles.heroPanel}>
        <View style={styles.heroCopy}>
          <Badge label="SILOC v1" tone="blue" />
          <Text style={styles.heroTitle}>Business analytics for logistics operations.</Text>
          <Text style={styles.heroDescription}>
            Upload CSV or Excel datasets, consolidate them into a single operational source, and explore late delivery, financial impact, and customer deterioration with protected access.
          </Text>
          <View style={styles.metricRail}>
            <View style={styles.metricCard}>
              <Text style={styles.metricValue}>4</Text>
              <Text style={styles.metricLabel}>analytics modules</Text>
            </View>
            <View style={styles.metricCard}>
              <Text style={styles.metricValue}>1</Text>
              <Text style={styles.metricLabel}>global consolidated dataset</Text>
            </View>
            <View style={styles.metricCard}>
              <Text style={styles.metricValue}>OIDC</Text>
              <Text style={styles.metricLabel}>Keycloak secured</Text>
            </View>
          </View>
        </View>

        <Card style={styles.card}>
          <Text style={styles.kicker}>Authentication</Text>
          <Text style={styles.title}>Sign in to SILOC</Text>
          <Text style={styles.description}>
            Use your Keycloak account to access uploads, consolidated datasets, and analytics modules.
          </Text>
          <Text style={styles.hint}>Issuer: {appConfig.keycloakIssuer}</Text>
          {busy ? (
            <View style={styles.busyRow}>
              <ActivityIndicator color="#2563eb" />
              <Text style={styles.busyText}>Completing login...</Text>
            </View>
          ) : (
            <Button
              label="Sign in with Keycloak"
              onPress={() => {
                setLoginError(null);
                void promptAsync();
              }}
              disabled={!request || !discovery}
            />
          )}
          {(loginError || error) && <Text style={styles.error}>{loginError ?? error}</Text>}
          <View style={styles.footerHints}>
            <Badge label="PKCE" tone="green" />
            <Badge label="Expo web-first" tone="purple" />
            <Badge label="JWT roles" tone="amber" />
          </View>
        </Card>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: '#08111f',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  heroPanel: {
    width: '100%',
    maxWidth: 1180,
    flexDirection: 'row',
    gap: 24,
    flexWrap: 'wrap',
    alignItems: 'stretch',
  },
  heroCopy: {
    flex: 1.2,
    minWidth: 320,
    backgroundColor: '#0f172a',
    borderRadius: 28,
    padding: 32,
    gap: 18,
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.12)',
  },
  heroTitle: {
    fontSize: 44,
    lineHeight: 48,
    fontWeight: '800',
    color: '#f8fafc',
    maxWidth: 560,
  },
  heroDescription: {
    color: '#94a3b8',
    fontSize: 16,
    lineHeight: 24,
    maxWidth: 620,
  },
  metricRail: {
    flexDirection: 'row',
    gap: 14,
    flexWrap: 'wrap',
    marginTop: 12,
  },
  metricCard: {
    minWidth: 150,
    borderRadius: 20,
    padding: 18,
    backgroundColor: 'rgba(30, 41, 59, 0.92)',
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.1)',
    gap: 6,
  },
  metricValue: {
    color: '#f8fafc',
    fontSize: 24,
    fontWeight: '800',
  },
  metricLabel: {
    color: '#94a3b8',
    fontSize: 13,
  },
  card: {
    flex: 0.9,
    minWidth: 320,
    maxWidth: 420,
    justifyContent: 'center',
  },
  kicker: {
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
    color: '#2563eb',
    fontWeight: '700',
  },
  title: {
    fontSize: 34,
    fontWeight: '800',
    color: '#0f172a',
  },
  description: {
    color: '#475569',
    fontSize: 15,
    lineHeight: 22,
  },
  hint: {
    fontSize: 12,
    color: '#64748b',
  },
  busyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  busyText: {
    color: '#1f2937',
  },
  error: {
    color: '#b91c1c',
    fontWeight: '600',
  },
  footerHints: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
    marginTop: 6,
  },
});
