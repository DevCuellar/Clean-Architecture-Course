// Layout de pestañas con una barra flotante a medida (no la nativa): una píldora con Resumen / Compras / Ajustes
// y, al lado, el botón "+" (FAB) que abre el modal de nueva compra. Reproduce la navegación inferior del
// prototipo. Las tres rutas de pestaña viven en esta carpeta; el FAB no es una pestaña, navega a /nueva-compra.

import { Tabs, useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Font, Palette } from '@/shared/presentation/constants/garantias-theme';

// Subconjunto de las props que el Tabs de expo-router pasa al tabBar y que esta barra usa. Se tipa en local
// para no depender de los tipos internos de react-navigation.
interface TabBarProps {
  state: { index: number; routes: { key: string; name: string }[] };
  navigateToTab: (routeKey: string) => void;
}

const TABS: Record<string, { label: string; glyph: string }> = {
  index: { label: 'Resumen', glyph: '◐' },
  compras: { label: 'Compras', glyph: '≡' },
  ajustes: { label: 'Ajustes', glyph: '⚙' },
};

function FloatingTabBar({ state, navigateToTab }: TabBarProps) {
  const router = useRouter();

  return (
    <View style={styles.wrapper}>
      <View style={styles.pill}>
        {state.routes.map((route, index) => {
          const meta = TABS[route.name];
          if (!meta) return null;
          const focused = state.index === index;

          const onPress = () => {
            if (!focused) navigateToTab(route.key);
          };

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              style={[styles.tab, { backgroundColor: focused ? Palette.ink : 'transparent' }]}>
              <Text style={[styles.glyph, { color: focused ? Palette.inkInverse : Palette.textTertiary }]}>{meta.glyph}</Text>
              <Text style={[styles.tabLabel, { color: focused ? Palette.inkInverse : Palette.textTertiary }]}>{meta.label}</Text>
            </Pressable>
          );
        })}
      </View>

      <Pressable accessibilityLabel="Nueva compra" style={styles.fab} onPress={() => router.push('/nueva-compra')}>
        <Text style={styles.fabPlus}>+</Text>
      </Pressable>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs tabBar={(props) => <FloatingTabBar {...props} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: Palette.bg } }}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="compras" />
      <Tabs.Screen name="ajustes" />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 30,
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
    zIndex: 5,
  },
  pill: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: 'rgba(255,253,248,0.92)',
    borderWidth: 1,
    borderColor: Palette.border,
    borderRadius: 999,
    padding: 5,
    shadowColor: 'rgba(27,26,23,0.12)',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 1,
    shadowRadius: 24,
    elevation: 6,
  },
  tab: {
    flex: 1,
    borderRadius: 999,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  glyph: {
    fontFamily: Font.mono,
    fontWeight: '500',
    fontSize: 15,
    lineHeight: 16,
  },
  tabLabel: {
    fontFamily: Font.sans,
    fontSize: 11,
    fontWeight: '500',
  },
  fab: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Palette.ink,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: 'rgba(27,26,23,0.3)',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 1,
    shadowRadius: 24,
    elevation: 8,
  },
  fabPlus: {
    color: Palette.inkInverse,
    fontSize: 30,
    fontWeight: '300',
    lineHeight: 34,
  },
});
