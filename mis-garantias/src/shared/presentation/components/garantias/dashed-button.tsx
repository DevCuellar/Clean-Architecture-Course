// Botón de borde punteado y fondo transparente ("+ Extender garantía", "Adjuntar foto"). Replica el estilo del
// prototipo para acciones secundarias de añadir.

import { Pressable, StyleSheet, Text, type ViewStyle } from 'react-native';

import { Font, Palette } from '@/shared/presentation/constants/garantias-theme';

export function DashedButton({ label, onPress, style }: { label: string; onPress: () => void; style?: ViewStyle }) {
  return (
    <Pressable onPress={onPress} style={[styles.button, style]}>
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: 'rgba(27,26,23,0.3)',
    borderRadius: 12,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontFamily: Font.sans,
    fontSize: 14,
    fontWeight: '500',
    color: Palette.ink,
  },
});
