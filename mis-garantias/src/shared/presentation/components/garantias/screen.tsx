// Contenedor de pantalla con scroll y el relleno común del prototipo (margen superior holgado y espacio
// inferior para que la barra flotante no tape el contenido). Centraliza ese layout para que todas las pantallas
// de pestaña se vean consistentes.

import { ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import type { ReactNode } from 'react';

import { Palette } from '@/shared/presentation/constants/garantias-theme';

export function Screen({ children, contentStyle }: { children: ReactNode; contentStyle?: StyleProp<ViewStyle> }) {
  return (
    <View style={styles.root}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, contentStyle]}
        showsVerticalScrollIndicator={false}>
        {children}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Palette.bg,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingTop: 60,
    paddingBottom: 120,
    paddingHorizontal: 20,
    gap: 18,
  },
});
