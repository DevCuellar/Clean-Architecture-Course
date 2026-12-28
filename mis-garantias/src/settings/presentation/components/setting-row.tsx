// Fila de ajuste: un título (con un valor de muestra opcional a la derecha) sobre un control. Se usa para
// Moneda, Tema y Garantía por defecto en la pantalla de Ajustes, replicando el estilo del prototipo.

import { StyleSheet, Text, View } from 'react-native';
import type { ReactNode } from 'react';

import { Font, Palette } from '@/shared/presentation/constants/garantias-theme';

export function SettingRow({ title, trailing, divider, children }: { title: string; trailing?: string; divider?: boolean; children: ReactNode }) {
  return (
    <View style={[styles.row, divider && styles.divider]}>
      <View style={styles.head}>
        <Text style={styles.title}>{title}</Text>
        {trailing ? <Text style={styles.trailing}>{trailing}</Text> : null}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    padding: 14,
    gap: 9,
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: Palette.divider,
  },
  head: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    gap: 8,
  },
  title: {
    fontFamily: Font.sans,
    fontWeight: '500',
    fontSize: 15,
    color: Palette.ink,
  },
  trailing: {
    fontFamily: Font.mono,
    fontSize: 12,
    color: Palette.textSecondary,
  },
});
