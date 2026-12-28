// Botón primario: la acción principal oscura de la app (Guardar compra, Exportar PDF, Agregar extensión…).
// Centraliza el estilo para que todas las acciones primarias se vean iguales al prototipo.

import { Pressable, StyleSheet, Text, type ViewStyle } from 'react-native';

import { Icon } from '@/shared/presentation/components/garantias/icon';
import { Font, Palette } from '@/shared/presentation/constants/garantias-theme';

type IconName = React.ComponentProps<typeof Icon>['name'];

export function PrimaryButton({ label, onPress, style, icon }: { label: string; onPress: () => void; style?: ViewStyle; icon?: IconName }) {
  return (
    <Pressable onPress={onPress} style={[styles.button, style]}>
      {icon ? <Icon name={icon} size={18} color={Palette.inkInverse} /> : null}
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: Palette.ink,
    borderRadius: 16,
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  label: {
    fontFamily: Font.sans,
    color: Palette.inkInverse,
    fontSize: 16,
    fontWeight: '500',
  },
});
