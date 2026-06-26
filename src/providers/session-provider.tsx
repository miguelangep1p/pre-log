import * as AuthSession from 'expo-auth-session';
import { createContext, PropsWithChildren, useContext, useEffect, useMemo, useState } from 'react';

import { authApi } from '@/api/auth/client';
import { getStoredValue, removeStoredValue, setStoredValue } from '@/lib/storage';
import { AuthenticatedUser } from '@/types/contracts';

const STORAGE_KEY = 'siloc_session';

type SessionStatus = 'loading' | 'authenticated' | 'unauthenticated';

interface SessionContextValue {
  status: SessionStatus;
  accessToken: string | null;
  user: AuthenticatedUser | null;
  error: string | null;
  completeSignIn: (tokenResponse: AuthSession.TokenResponse) => Promise<void>;
  signOut: () => void;
}

const SessionContext = createContext<SessionContextValue | undefined>(undefined);

export function SessionProvider({ children }: PropsWithChildren) {
  const [status, setStatus] = useState<SessionStatus>('loading');
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void restoreSession();
  }, []);

  async function restoreSession() {
    const storedToken = getStoredValue(STORAGE_KEY);
    if (!storedToken) {
      setStatus('unauthenticated');
      return;
    }

    try {
        const { data: profile } = await authApi.me(storedToken);
      setAccessToken(storedToken);
      setUser(profile);
      setStatus('authenticated');
    } catch (restoreError) {
      removeStoredValue(STORAGE_KEY);
      setAccessToken(null);
      setUser(null);
      setError(restoreError instanceof Error ? restoreError.message : 'No se pudo restaurar la sesión');
      setStatus('unauthenticated');
    }
  }

  async function completeSignIn(tokenResponse: AuthSession.TokenResponse) {
    const { data: profile } = await authApi.me(tokenResponse.accessToken);
    setStoredValue(STORAGE_KEY, tokenResponse.accessToken);
    setAccessToken(tokenResponse.accessToken);
    setUser(profile);
    setError(null);
    setStatus('authenticated');
  }

  function signOut() {
    removeStoredValue(STORAGE_KEY);
    setAccessToken(null);
    setUser(null);
    setStatus('unauthenticated');
  }

  const value = useMemo(
    () => ({
      status,
      accessToken,
      user,
      error,
      completeSignIn,
      signOut,
    }),
    [accessToken, error, status, user],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error('useSession must be used inside SessionProvider');
  }
  return context;
}

export async function exchangeAuthorizationCode(params: {
  code: string;
  redirectUri: string;
  codeVerifier: string;
  clientId: string;
  discovery: Pick<AuthSession.DiscoveryDocument, 'tokenEndpoint'>;
}) {
  return AuthSession.exchangeCodeAsync(
    {
      code: params.code,
      clientId: params.clientId,
      redirectUri: params.redirectUri,
      extraParams: {
        code_verifier: params.codeVerifier,
      },
    },
    params.discovery,
  );
}
