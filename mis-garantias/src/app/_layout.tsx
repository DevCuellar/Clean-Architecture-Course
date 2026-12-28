// Layout raíz de la app. Monta, de fuera hacia dentro, toda la infraestructura de presentación: la conexión
// SQLite (migrada al abrir), el cliente de React Query, la raíz de composición (casos de uso) y el toast global.
// Dentro va el Stack de navegación (pestañas + detalle + modal de nueva compra). Es el único punto donde la UI
// se conecta con la base de datos y el contenedor; las pantallas solo consumen hooks.

import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { QueryClientProvider } from '@tanstack/react-query';

import { DATABASE_NAME } from '@/shared/infraestructure/database/schema';
import { migrateDbIfNeeded } from '@/shared/infraestructure/database/database';
import { queryClient } from '@/shared/presentation/composition/query-client';
import { ContainerProvider } from '@/shared/presentation/composition/container-context';
import { Toast } from '@/shared/presentation/components/garantias/toast';
import { Palette } from '@/shared/presentation/constants/garantias-theme';

SplashScreen.preventAutoHideAsync();

function Loading() {
  return (
    <View style={styles.loading}>
      <ActivityIndicator color={Palette.green} />
    </View>
  );
}

export default function RootLayout() {
  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  return (
    <View style={styles.root}>
      <SQLiteProvider databaseName={DATABASE_NAME} onInit={migrateDbIfNeeded}>
        <QueryClientProvider client={queryClient}>
          <ContainerProvider fallback={<Loading />}>
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: Palette.bg },
              }}>
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="producto/[id]" />
              <Stack.Screen name="nueva-compra" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
            </Stack>
            <Toast />
          </ContainerProvider>
        </QueryClientProvider>
      </SQLiteProvider>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Palette.bg,
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.bg,
  },
});
