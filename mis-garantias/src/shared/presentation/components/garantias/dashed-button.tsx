// Botón de borde punteado y fondo transparente ("+ Extender garantía", "Adjuntar foto"). Replica el estilo del
// prototipo para acciones secundarias de añadir.

import { Pressable, StyleSheet, Text, type ViewStyle } from 'react-native';

import { Icon } from '@/shared/presentation/components/garantias/icon';
import { Font, Palette } from '@/shared/presentation/constants/garantias-theme';

type IconName = React.ComponentProps<typeof Icon>['name'];

export function DashedButton({ label, onPress, style, icon }: { label: string; onPress: () => void; style?: ViewStyle; icon?: IconName }) {
  return (
    <Pressable onPress={onPress} style={[styles.button, style]}>
      {icon ? <Icon name={icon} size={16} color={Palette.ink} /> : null}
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  label: {
    fontFamily: Font.sans,
    fontSize: 14,
    fontWeight: '500',
    color: Palette.ink,
  },
});
