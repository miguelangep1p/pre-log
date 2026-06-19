export type SocialProviderAlias = 'google' | 'github' | 'apple' | 'microsoft' | 'gitlab';

function parseSocialProviders(input: string | undefined): SocialProviderAlias[] {
  if (!input) {
    return ['google', 'github'];
  }

  const allowed = new Set<SocialProviderAlias>(['google', 'github', 'apple', 'microsoft', 'gitlab']);

  return input
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter((item): item is SocialProviderAlias => allowed.has(item as SocialProviderAlias));
}

export const appConfig = {
  apiBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL ?? 'http://localhost:3000',
  keycloakIssuer:
    process.env.EXPO_PUBLIC_KEYCLOAK_ISSUER ?? 'http://localhost:8080/realms/siloc',
  keycloakClientId: process.env.EXPO_PUBLIC_KEYCLOAK_CLIENT_ID ?? 'siloc-web',
  socialProviders: parseSocialProviders(process.env.EXPO_PUBLIC_KEYCLOAK_SOCIAL_PROVIDERS),
};
