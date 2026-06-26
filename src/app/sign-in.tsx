import * as AuthSession from 'expo-auth-session';
import { Image } from 'expo-image';
import { Redirect } from 'expo-router';
import { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { Button, Card } from '@/components/app/ui';
import { appConfig, SocialProviderAlias } from '@/lib/config';
import { exchangeAuthorizationCode, useSession } from '@/providers/session-provider';

interface ProviderPresentation {
  alias: SocialProviderAlias;
  label: string;
  logoUri: string;
}

const PROVIDER_PRESENTATIONS: Record<SocialProviderAlias, ProviderPresentation> = {
  google: {
    alias: 'google',
    label: 'Google',
    logoUri:
      'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><path fill="%23FFC107" d="M43.611 20.083H42V20H24v8h11.303C33.654 32.657 29.233 36 24 36c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.27 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"/><path fill="%23FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.27 4 24 4c-7.682 0-14.348 4.337-17.694 10.691z"/><path fill="%234CAF50" d="M24 44c5.167 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.143 35.091 26.693 36 24 36c-5.212 0-9.619-3.329-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"/><path fill="%231976D2" d="M43.611 20.083H42V20H24v8h11.303c-.792 2.238-2.231 4.166-4.084 5.571.001-.001 6.19 5.238 6.19 5.238C37.011 39.145 44 34 44 24c0-1.341-.138-2.65-.389-3.917z"/></svg>',
  },
  github: {
    alias: 'github',
    label: 'GitHub',
    logoUri:
      'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 98 96"><path fill="%23111827" d="M49 0C21.9 0 0 22.4 0 50c0 22.1 14.3 40.8 34.2 47.4 2.5.5 3.4-1.1 3.4-2.4 0-1.2 0-5.2-.1-9.5-13.9 3.1-16.8-6-16.8-6-2.3-5.9-5.6-7.5-5.6-7.5-4.6-3.2.4-3.1.4-3.1 5.1.4 7.8 5.3 7.8 5.3 4.5 7.9 11.9 5.6 14.8 4.3.5-3.3 1.8-5.6 3.2-6.9-11.1-1.3-22.8-5.7-22.8-25.3 0-5.6 2-10.2 5.2-13.8-.5-1.3-2.3-6.5.5-13.6 0 0 4.3-1.4 14.1 5.3 4.1-1.2 8.5-1.8 12.9-1.8s8.8.6 12.9 1.8c9.8-6.7 14.1-5.3 14.1-5.3 2.8 7.1 1 12.3.5 13.6 3.2 3.6 5.2 8.2 5.2 13.8 0 19.7-11.7 24-22.9 25.3 1.8 1.6 3.4 4.6 3.4 9.4 0 6.8-.1 12.2-.1 13.9 0 1.3.9 2.9 3.4 2.4C83.7 90.7 98 72 98 50 98 22.4 76.1 0 49 0z"/></svg>',
  },
  apple: {
    alias: 'apple',
    label: 'Apple',
    logoUri:
      'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 814 1000"><path fill="%23111827" d="M788 339c-6-5-111-66-111-199 0-154 130-227 136-231-74-108-190-123-231-126-98-10-192 58-241 58-50 0-126-56-207-54-107 2-206 62-261 156-112 194-29 482 80 639 53 77 117 163 200 160 80-3 111-51 208-51s125 51 210 49c87-2 142-79 194-156 61-89 86-176 87-181-2-1-166-64-168-253zM493 58C537 4 567-70 559-144c-63 3-139 42-184 96-41 47-77 123-67 195 71 6 144-36 185-89z" transform="translate(0 144) scale(0.72)"/></svg>',
  },
  microsoft: {
    alias: 'microsoft',
    label: 'Microsoft',
    logoUri:
      'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 23 23"><path fill="%23f25022" d="M1 1h10v10H1z"/><path fill="%2300a4ef" d="M12 1h10v10H12z"/><path fill="%237fba00" d="M1 12h10v10H1z"/><path fill="%23ffb900" d="M12 12h10v10H12z"/></svg>',
  },
  gitlab: {
    alias: 'gitlab',
    label: 'GitLab',
    logoUri:
      'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36"><path fill="%23fc6d26" d="M18 34.5 24.6 14H11.4z"/><path fill="%23e24329" d="M18 34.5 11.4 14H2.1z"/><path fill="%23fc6d26" d="M2.1 14 .1 20.3a1.3 1.3 0 0 0 .5 1.5L18 34.5z"/><path fill="%23e24329" d="M2.1 14h9.3L7.4 1.7c-.2-.7-1.2-.7-1.4 0z"/><path fill="%23fca326" d="M18 34.5 24.6 14h9.3z"/><path fill="%23fc6d26" d="M33.9 14 35.9 20.3a1.3 1.3 0 0 1-.5 1.5L18 34.5z"/><path fill="%23e24329" d="M33.9 14h-9.3l4-12.3c.2-.7 1.2-.7 1.4 0z"/></svg>',
  },
};

export default function SignInScreen() {
  const { status, completeSignIn, error } = useSession();
  const [busyProvider, setBusyProvider] = useState<string | null>(null);
  const [loginError, setLoginError] = useState<string | null>(null);
  const discovery = AuthSession.useAutoDiscovery(appConfig.keycloakIssuer);
  const redirectUri =
    typeof window !== 'undefined'
      ? `${window.location.origin}/sign-in`
      : AuthSession.makeRedirectUri({ path: 'sign-in' });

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
      clientId: appConfig.keycloakClientId,
      redirectUri,
      responseType: AuthSession.ResponseType.Code,
      usePKCE: true,
      scopes: ['openid', 'profile', 'email'],
      extraParams: providerAlias ? { kc_idp_hint: providerAlias } : undefined,
    });

    try {
      const response = await request.promptAsync(discovery);

      if (response.type === 'dismiss' || response.type === 'cancel' || response.type === 'opened') {
        return;
      }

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
    }
  }

  if (status === 'authenticated') {
    return <Redirect href="/dashboard" />;
  }

  return (
    <View style={styles.page}>
      <Card style={styles.card}>
        <View style={styles.brandRow}>
          <View style={styles.brandDot} />
          <Text style={styles.brandText}>SILOC</Text>
        </View>

        <View style={styles.headerBlock}>
          <Text style={styles.title}>Bienvenido</Text>
          <Text style={styles.description}>
            Accede con tu proveedor preferido o usa tu cuenta del portal.
          </Text>
        </View>

        <View style={styles.socialList}>
          {socialProviders.map((provider) => {
            const loading = busyProvider === provider.alias;
            return (
              <Pressable
                key={provider.alias}
                accessibilityRole="button"
                disabled={Boolean(busyProvider) || !discovery}
                onPress={() => {
                  void startSignIn(provider.alias);
                }}
                style={({ pressed }) => [
                  styles.socialButton,
                  pressed && !busyProvider && styles.socialButtonPressed,
                  (busyProvider || !discovery) && styles.socialButtonDisabled,
                ]}>
                <View style={styles.socialMark}>
                  <Image source={provider.logoUri} style={styles.socialLogo} contentFit="contain" />
                </View>

                <View style={styles.socialCopy}>
                  <Text style={styles.socialTitle}>
                    {loading ? `Conectando ${provider.label}...` : `Continuar con ${provider.label}`}
                  </Text>
                </View>

                {loading ? (
                  <ActivityIndicator color="#0f172a" />
                ) : (
                  <Text style={styles.socialArrow}>{'>'}</Text>
                )}
              </Pressable>
            );
          })}
        </View>

        <View style={styles.dividerRow}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>o</Text>
          <View style={styles.dividerLine} />
        </View>

        <Button
          label={busyProvider === 'keycloak' ? 'Abriendo...' : 'Usar cuenta SILOC'}
          onPress={() => {
            void startSignIn();
          }}
          disabled={Boolean(busyProvider) || !discovery}
          variant="secondary"
        />

        {(loginError || error) && <Text style={styles.error}>{loginError ?? error}</Text>}
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: '#f7f3ee',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 440,
    justifyContent: 'center',
    padding: 28,
    borderRadius: 28,
    backgroundColor: '#fffdfa',
    borderColor: '#efe7de',
    shadowColor: '#7c6f64',
    shadowOpacity: 0.08,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 10 },
    elevation: 2,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brandDot: {
    width: 10,
    height: 10,
    borderRadius: 999,
    backgroundColor: '#ff5a5f',
  },
  brandText: {
    color: '#0f172a',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  headerBlock: {
    gap: 8,
  },
  title: {
    fontSize: 28,
    lineHeight: 32,
    fontWeight: '700',
    color: '#111827',
  },
  description: {
    fontSize: 14,
    lineHeight: 21,
    color: '#6b7280',
  },
  socialList: {
    gap: 12,
  },
  socialButton: {
    minHeight: 62,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    backgroundColor: '#ffffff',
    borderColor: '#e8e1d7',
  },
  socialButtonPressed: {
    opacity: 0.9,
  },
  socialButtonDisabled: {
    opacity: 0.68,
  },
  socialMark: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fbf8f4',
    borderWidth: 1,
    borderColor: '#eee6dc',
  },
  socialLogo: {
    width: 18,
    height: 18,
  },
  socialCopy: {
    flex: 1,
  },
  socialTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  socialArrow: {
    fontSize: 16,
    fontWeight: '500',
    color: '#94a3b8',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#ece4da',
  },
  dividerText: {
    color: '#9ca3af',
    fontSize: 12,
    fontWeight: '500',
  },
  error: {
    color: '#b91c1c',
    fontSize: 13,
    lineHeight: 18,
  },
});
