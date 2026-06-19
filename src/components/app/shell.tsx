import { PropsWithChildren } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { usePathname, useRouter } from 'expo-router';

import { useSession } from '@/providers/session-provider';

const navGroups = [
  {
    title: 'Principal',
    items: [
      { href: '/dashboard', label: 'Dashboard Global', short: 'Dashboard' },
      { href: '/uploads', label: 'Carga de Datos', short: 'Carga' },
    ],
  },
  {
    title: 'Analisis Predictivo',
    items: [
      { href: '/late-delivery', label: 'Riesgo de Entrega', short: 'Entrega' },
      { href: '/financial-impact', label: 'Impacto Financiero', short: 'Finanzas' },
      { href: '/customer-deterioration', label: 'Deterioro del Cliente', short: 'Clientes' },
      { href: '/alerts-analytics', label: 'Analisis de Alertas', short: 'Alertas +' },
    ],
  },
  {
    title: 'Automatizacion',
    items: [
      { href: '/automation', label: 'Automatizacion ETL', short: 'ETL' },
      { href: '/alerts', label: 'Gestion de Alertas', short: 'Gestion' },
      { href: '/alert-log', label: 'Bitacora de Alertas', short: 'Bitacora' },
    ],
  },
];

export function AppShell({ children }: PropsWithChildren) {
  const { width } = useWindowDimensions();
  const pathname = usePathname();
  const router = useRouter();
  const { user, signOut } = useSession();
  const isDesktop = width >= 980;

  const navigation = (
    <View style={[styles.navCard, isDesktop ? styles.sidebar : styles.topbar]}>
      <View style={styles.brandRow}>
        <View style={styles.brandIcon}>
          <Text style={styles.brandIconMark}>S</Text>
        </View>
        <View style={styles.brandBlock}>
          <Text style={styles.brand}>SILOC</Text>
          <Text style={styles.brandCaption}>Sistema de Inteligencia Logística</Text>
        </View>
      </View>

      <View style={styles.navGroups}>
        {navGroups.map((group) => (
          <View key={group.title} style={styles.navGroup}>
            {isDesktop ? <Text style={styles.navGroupTitle}>{group.title}</Text> : null}
            <View style={[styles.navList, !isDesktop && styles.navListCompact]}>
              {group.items.map((item) => {
                const active = pathname === item.href;
                return (
                  <Pressable
                    key={item.href}
                    onPress={() => router.replace(item.href as never)}
                    style={[styles.navItem, active && styles.navItemActive]}>
                    <View style={[styles.navIndicator, active && styles.navIndicatorActive]} />
                    <Text style={[styles.navLabel, active && styles.navLabelActive]}>
                      {isDesktop ? item.label : item.short}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ))}
      </View>

      <View style={styles.footerBlock}>
        <View style={styles.versionCard}>
          <Text style={styles.versionText}>Versión 1.0.0</Text>
          <Text style={styles.userText}>
            {user?.preferredUsername ?? user?.email ?? 'Authenticated'}
          </Text>
        </View>
        <Pressable
          onPress={() => {
            signOut();
            router.replace('/sign-in');
          }}
          style={styles.signOutButton}>
          <Text style={styles.signOutLabel}>Sign out</Text>
        </Pressable>
      </View>
    </View>
  );

  if (isDesktop) {
    return (
      <View style={styles.desktopShell}>
        {navigation}
        <View style={styles.desktopContent}>{children}</View>
      </View>
    );
  }

  return (
    <View style={styles.mobileShell}>
      {navigation}
      <View style={styles.mobileContent}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  desktopShell: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#e2e8f0',
  },
  desktopContent: {
    flex: 1,
  },
  mobileShell: {
    flex: 1,
    backgroundColor: '#e2e8f0',
  },
  mobileContent: {
    flex: 1,
  },
  navCard: {
    backgroundColor: '#0f172a',
    padding: 20,
    gap: 18,
  },
  sidebar: {
    width: 288,
    shadowColor: '#020617',
    shadowOpacity: 0.28,
    shadowRadius: 22,
    shadowOffset: { width: 8, height: 0 },
    elevation: 8,
  },
  topbar: {
    borderBottomWidth: 1,
    borderBottomColor: '#1e293b',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  brandIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: '#2563eb',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#2563eb',
    shadowOpacity: 0.35,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
  },
  brandIconMark: {
    color: '#ffffff',
    fontSize: 24,
    fontWeight: '800',
  },
  brandBlock: {
    gap: 4,
    flexShrink: 1,
  },
  brand: {
    color: '#f8fafc',
    fontSize: 28,
    fontWeight: '800',
  },
  brandCaption: {
    color: '#94a3b8',
    fontSize: 13,
  },
  navList: {
    gap: 8,
  },
  navGroups: {
    gap: 16,
  },
  navGroup: {
    gap: 8,
  },
  navGroupTitle: {
    color: '#94a3b8',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    paddingHorizontal: 4,
  },
  navListCompact: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: 'rgba(51, 65, 85, 0.42)',
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.08)',
  },
  navItemActive: {
    backgroundColor: '#2563eb',
    shadowColor: '#2563eb',
    shadowOpacity: 0.28,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
  },
  navIndicator: {
    width: 8,
    height: 8,
    borderRadius: 999,
    backgroundColor: '#64748b',
  },
  navIndicatorActive: {
    backgroundColor: '#ffffff',
  },
  navLabel: {
    color: '#cbd5e1',
    fontWeight: '600',
  },
  navLabelActive: {
    color: '#ffffff',
  },
  footerBlock: {
    marginTop: 'auto',
    gap: 10,
  },
  versionCard: {
    backgroundColor: 'rgba(51, 65, 85, 0.42)',
    borderRadius: 14,
    padding: 12,
    gap: 4,
  },
  versionText: {
    color: '#e2e8f0',
    fontSize: 12,
    fontWeight: '700',
  },
  userText: {
    color: '#94a3b8',
    fontSize: 12,
  },
  signOutButton: {
    backgroundColor: '#7f1d1d',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  signOutLabel: {
    color: '#ffffff',
    fontWeight: '700',
  },
});
