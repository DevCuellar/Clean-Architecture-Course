// Interruptor (toggle) de los avisos y preferencias. Pista verde cuando está activo, gris cuando no; la perilla
// se desliza de izquierda a derecha. Imita el switch del prototipo sin depender de un componente nativo.

import { Pressable, StyleSheet, View } from 'react-native';

import { Palette } from '@/shared/presentation/constants/garantias-theme';

export function Toggle({ on, onPress }: { on: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.track, { backgroundColor: on ? Palette.green : Palette.toggleOff }]}>
      <View style={[styles.knob, { left: on ? 21 : 3 }]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  track: {
    width: 46,
    height: 28,
    borderRadius: 999,
    justifyContent: 'center',
  },
  knob: {
    position: 'absolute',
    top: 3,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#fff',
    shadowColor: 'rgba(0,0,0,0.25)',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 3,
    elevation: 2,
  },
});
