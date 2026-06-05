export const appConfig = {
  apiBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL ?? 'http://localhost:3000',
  keycloakIssuer:
    process.env.EXPO_PUBLIC_KEYCLOAK_ISSUER ?? 'http://localhost:8080/realms/siloc',
  keycloakClientId: process.env.EXPO_PUBLIC_KEYCLOAK_CLIENT_ID ?? 'siloc-web',
};
