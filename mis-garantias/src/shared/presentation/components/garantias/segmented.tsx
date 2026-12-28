// Control segmentado (segmented control) sobre una pista redondeada, como el de estado en Compras o el de
// moneda/tema en Ajustes. La opción activa se eleva con fondo claro y sombra, igual que el prototipo.

import { Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';

import { Font, Palette } from '@/shared/presentation/constants/garantias-theme';

export interface SegmentedOption<T extends string | number> {
  value: T;
  label: string;
}

interface SegmentedProps<T extends string | number> {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  trackColor?: string;
  style?: ViewStyle;
}

export function Segmented<T extends string | number>({ options, value, onChange, trackColor = Palette.segmentTrack, style }: SegmentedProps<T>) {
  return (
    <View style={[styles.track, { backgroundColor: trackColor }, style]}>
      {options.map((option) => {
        const active = option.value === value;
        return (
          <Pressable
            key={String(option.value)}
            onPress={() => onChange(option.value)}
            style={[styles.item, active && styles.itemActive]}>
            <Text style={[styles.label, { color: active ? Palette.ink : Palette.textTertiary }]} numberOfLines={1}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    borderRadius: 12,
    padding: 3,
    gap: 2,
  },
  item: {
    flex: 1,
    borderRadius: 9,
    paddingVertical: 8,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemActive: {
    backgroundColor: Palette.surface,
    shadowColor: 'rgba(27,26,23,0.15)',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 3,
    elevation: 1,
  },
  label: {
    fontFamily: Font.sans,
    fontWeight: '500',
    fontSize: 13,
  },
});
