// Botón de la sección "Tus datos" en Ajustes: una fila pulsable con etiqueta a la izquierda y, opcionalmente,
// un valor a la derecha. La variante destructiva (restaurar datos de ejemplo) se pinta en rojo.

import { Pressable, StyleSheet, Text } from 'react-native';

import { Font, Palette } from '@/shared/presentation/constants/garantias-theme';

export function DataButton({ label, trailing, divider, destructive, onPress }: { label: string; trailing?: string; divider?: boolean; destructive?: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.button, divider && styles.divider]}>
      <Text style={[styles.label, destructive && { color: Palette.redInk }]}>{label}</Text>
      {trailing ? <Text style={styles.trailing}>{trailing}</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 14,
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: Palette.divider,
  },
  label: {
    fontFamily: Font.sans,
    fontSize: 15,
    color: Palette.ink,
  },
  trailing: {
    fontFamily: Font.mono,
    fontSize: 12,
    color: Palette.textSecondary,
  },
});
