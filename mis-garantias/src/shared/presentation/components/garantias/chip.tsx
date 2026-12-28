// Chip de filtro con forma de píldora (categorías y tiendas en Compras, categorías en el formulario). Activo:
// relleno oscuro con texto claro; inactivo: superficie clara con borde tenue. Replica el estilo del prototipo.

import { Pressable, StyleSheet, Text } from 'react-native';

import { Font, Palette } from '@/shared/presentation/constants/garantias-theme';

export function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        {
          backgroundColor: selected ? Palette.ink : Palette.surface,
          borderColor: selected ? Palette.ink : Palette.borderStrong,
        },
      ]}>
      <Text style={[styles.label, { color: selected ? Palette.inkInverse : Palette.textTertiary }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingVertical: 7,
    paddingHorizontal: 12,
  },
  label: {
    fontFamily: Font.sans,
    fontSize: 13,
  },
});
