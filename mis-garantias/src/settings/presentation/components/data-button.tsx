// Botón de la sección "Tus datos" en Ajustes: una fila pulsable con etiqueta a la izquierda y, opcionalmente,
// un valor a la derecha. La variante destructiva (restaurar datos de ejemplo) se pinta en rojo.

import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/shared/presentation/components/garantias/icon';
import { Font, Palette } from '@/shared/presentation/constants/garantias-theme';

type IconName = React.ComponentProps<typeof Icon>['name'];

export function DataButton({ label, trailing, divider, destructive, onPress, icon }: { label: string; trailing?: string; divider?: boolean; destructive?: boolean; onPress: () => void; icon?: IconName }) {
  const tint = destructive ? Palette.redInk : Palette.ink;
  return (
    <Pressable onPress={onPress} style={[styles.button, divider && styles.divider]}>
      <View style={styles.leading}>
        {icon ? <Icon name={icon} size={18} color={tint} /> : null}
        <Text style={[styles.label, destructive && { color: Palette.redInk }]}>{label}</Text>
      </View>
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
  leading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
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
