// Botón primario: la acción principal oscura de la app (Guardar compra, Exportar PDF, Agregar extensión…).
// Centraliza el estilo para que todas las acciones primarias se vean iguales al prototipo.

import { Pressable, StyleSheet, Text, type ViewStyle } from 'react-native';

import { Font, Palette } from '@/shared/presentation/constants/garantias-theme';

export function PrimaryButton({ label, onPress, style }: { label: string; onPress: () => void; style?: ViewStyle }) {
  return (
    <Pressable onPress={onPress} style={[styles.button, style]}>
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: Palette.ink,
    borderRadius: 16,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontFamily: Font.sans,
    color: Palette.inkInverse,
    fontSize: 16,
    fontWeight: '500',
  },
});
