// Toast global: la barra oscura que confirma acciones ("Compra guardada…"). Lee el mensaje del store de Zustand
// y se superpone arriba. Montado una vez en el layout raíz para que cualquier pantalla pueda dispararlo.

import { StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/shared/presentation/components/garantias/icon';
import { Font, Palette } from '@/shared/presentation/constants/garantias-theme';
import { useToastStore } from '@/shared/presentation/stores/toast-store';

export function Toast() {
  const message = useToastStore((state) => state.message);
  if (!message) return null;

  return (
    <View style={styles.wrapper} pointerEvents="none">
      <View style={styles.toast}>
        <Icon name="checkmark-circle" size={18} color={Palette.greenSoft} />
        <Text style={styles.text}>{message}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    top: 58,
    left: 20,
    right: 20,
    zIndex: 40,
    alignItems: 'stretch',
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Palette.ink,
    borderRadius: 14,
    paddingVertical: 13,
    paddingHorizontal: 15,
    shadowColor: 'rgba(0,0,0,0.25)',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 1,
    shadowRadius: 30,
    elevation: 6,
  },
  text: {
    flex: 1,
    fontFamily: Font.sans,
    color: Palette.inkInverse,
    fontSize: 14,
  },
});
