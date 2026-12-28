// Badge de estado de garantía (Vigente / Por vencer / Vencida): la píldora de color que aparece en cada fila y
// en el detalle. Centraliza el estilo para que el color y la etiqueta sean coherentes en toda la app.

import { StyleSheet, Text, View } from 'react-native';

import { Font } from '@/shared/presentation/constants/garantias-theme';

export function StatusBadge({ label, fg, bg }: { label: string; fg: string; bg: string }) {
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.text, { color: fg }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  text: {
    fontFamily: Font.mono,
    fontWeight: '500',
    fontSize: 11,
  },
});
