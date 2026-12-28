// Sheet "Extender garantía": permite añadir meses extra o una segunda póliza a un producto. Crea una nueva
// Warranty encadenada (empieza donde termina la cobertura actual) vía el caso de uso. Replica el formulario del
// prototipo: tipo (segmentado), aseguradora (si es póliza), meses (presets) y preview del nuevo vencimiento.

import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { BottomSheet } from '@/shared/presentation/components/garantias/bottom-sheet';
import { Segmented } from '@/shared/presentation/components/garantias/segmented';
import { Chip } from '@/shared/presentation/components/garantias/chip';
import { PrimaryButton } from '@/shared/presentation/components/garantias/primary-button';
import { useCreateWarranty } from '@/warranties/presentation/hooks/use-warranties';
import { useToastStore } from '@/shared/presentation/stores/toast-store';
import { formatDate } from '@/shared/presentation/lib/format';
import { addMonths } from '@/shared/domain/value-objects/iso-date';
import { Font, Palette } from '@/shared/presentation/constants/garantias-theme';
import type { ProductDetail } from '@/warranties/presentation/hooks/use-product-detail';
import type { WarrantyType } from '@/warranties/domain/entities/warranty.entity';

const TYPE_OPTIONS: { value: WarrantyType; label: string }[] = [
  { value: 'extended', label: 'Meses extra' },
  { value: 'store', label: 'Segunda póliza' },
];

const MONTH_PRESETS = [3, 6, 12, 24];

export function ExtendWarrantySheet({ visible, onClose, detail }: { visible: boolean; onClose: () => void; detail: ProductDetail }) {
  const [type, setType] = useState<WarrantyType>('extended');
  const [months, setMonths] = useState(12);
  const [provider, setProvider] = useState('');
  const [error, setError] = useState('');
  const createWarranty = useCreateWarranty();
  const flash = useToastStore((s) => s.flash);

  const isPolicy = type === 'store';
  const preview = `Nuevo vencimiento: ${formatDate(addMonths(detail.endDate, months))}`;

  const apply = () => {
    if (isPolicy && !provider.trim()) {
      setError('Indica la aseguradora o tienda');
      return;
    }
    createWarranty.mutate(
      {
        productId: detail.productId,
        type,
        provider: isPolicy ? provider.trim() : 'Meses extra',
        startDate: detail.endDate,
        durationMonths: months,
      },
      {
        onSuccess: () => {
          flash(`Garantía extendida ${months} meses`);
          setProvider('');
          setError('');
          onClose();
        },
      },
    );
  };

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <Text style={styles.title}>Extender garantía</Text>

      <Segmented options={TYPE_OPTIONS} value={type} onChange={(t) => { setType(t); setError(''); }} trackColor={Palette.bgAlt} />

      {isPolicy && (
        <View style={styles.field}>
          <Text style={styles.fieldLabel}>Aseguradora o tienda</Text>
          <TextInput
            value={provider}
            onChangeText={(t) => { setProvider(t); setError(''); }}
            placeholder="Ej. Garantía Extendida Falabella"
            placeholderTextColor={Palette.textSecondary}
            style={styles.input}
          />
        </View>
      )}

      <View style={styles.field}>
        <Text style={styles.fieldLabel}>Meses adicionales</Text>
        <View style={styles.presets}>
          {MONTH_PRESETS.map((preset) => (
            <View key={preset} style={styles.presetItem}>
              <Chip label={`+${preset}`} selected={months === preset} onPress={() => setMonths(preset)} />
            </View>
          ))}
        </View>
      </View>

      <Text style={styles.preview}>{preview}</Text>
      {!!error && <Text style={styles.error}>{error}</Text>}

      <PrimaryButton icon="add" label="Agregar extensión" onPress={apply} />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  title: {
    fontFamily: Font.display,
    fontWeight: '700',
    fontSize: 24,
    color: Palette.ink,
  },
  field: { gap: 8 },
  fieldLabel: {
    fontFamily: Font.sans,
    fontSize: 13,
    fontWeight: '500',
    color: Palette.textTertiary,
  },
  input: {
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Palette.borderStrong,
    backgroundColor: Palette.surface,
    paddingHorizontal: 13,
    fontFamily: Font.sans,
    fontSize: 16,
    color: Palette.ink,
    // @ts-expect-error: outline solo existe en react-native-web.
    outlineStyle: 'none',
  },
  presets: {
    flexDirection: 'row',
    gap: 6,
  },
  presetItem: { flex: 1 },
  preview: {
    fontFamily: Font.mono,
    fontSize: 13,
    color: Palette.textTertiary,
  },
  error: {
    fontFamily: Font.sans,
    fontSize: 13,
    color: Palette.redInk,
  },
});
