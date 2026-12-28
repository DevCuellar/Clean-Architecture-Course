// Layout de pestañas con una barra flotante a medida (no la nativa): una píldora con Resumen / Compras / Ajustes
// y, al lado, el botón "+" (FAB) que abre el modal de nueva compra. Reproduce la navegación inferior del
// prototipo. Las tres rutas de pestaña viven en esta carpeta; el FAB no es una pestaña, navega a /nueva-compra.

import { Ionicons } from '@expo/vector-icons';
import { Tabs, useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/shared/presentation/components/garantias/icon';
import { Palette } from '@/shared/presentation/constants/garantias-theme';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

// Subconjunto de las props que el Tabs de expo-router pasa al tabBar y que esta barra usa. Se tipa en local
// para no depender de los tipos internos de react-navigation.
interface TabBarProps {
  state: { index: number; routes: { key: string; name: string }[] };
  navigateToTab: (routeKey: string) => void;
}

// El navbar muestra solo iconos (sin etiqueta de texto): la pestaña activa usa el icono "filled" y las
// inactivas el "outline". El nombre se conserva en accessibilityLabel para lectores de pantalla.
const TABS: Record<string, { label: string; active: IconName; inactive: IconName }> = {
  index: { label: 'Resumen', active: 'grid', inactive: 'grid-outline' },
  compras: { label: 'Compras', active: 'receipt', inactive: 'receipt-outline' },
  ajustes: { label: 'Ajustes', active: 'settings', inactive: 'settings-outline' },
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
              accessibilityLabel={meta.label}
              onPress={onPress}
              style={[styles.tab, { backgroundColor: focused ? Palette.ink : 'transparent' }]}>
              <Icon
                name={focused ? meta.active : meta.inactive}
                size={22}
                color={focused ? Palette.inkInverse : Palette.textTertiary}
              />
            </Pressable>
          );
        })}
      </View>

      <Pressable accessibilityLabel="Nueva compra" style={styles.fab} onPress={() => router.push('/nueva-compra')}>
        <Icon name="add" size={30} color={Palette.inkInverse} />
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
});
