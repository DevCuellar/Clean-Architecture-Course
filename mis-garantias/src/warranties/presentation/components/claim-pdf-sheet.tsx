// Sheet "Documento de reclamo": previsualiza el PDF que el usuario compartiría para reclamar la garantía, con
// los datos del producto y su cobertura. En esta demo "Compartir PDF" solo confirma con un toast; la generación
// real del archivo quedaría en infraestructura.

import { StyleSheet, Text, View } from 'react-native';

import { BottomSheet } from '@/shared/presentation/components/garantias/bottom-sheet';
import { PrimaryButton } from '@/shared/presentation/components/garantias/primary-button';
import { useToastStore } from '@/shared/presentation/stores/toast-store';
import { useToday } from '@/shared/presentation/composition/container-context';
import { formatDate } from '@/shared/presentation/lib/format';
import { Font, Palette } from '@/shared/presentation/constants/garantias-theme';
import type { ProductDetail } from '@/warranties/presentation/hooks/use-product-detail';

// Fila de dato del documento (etiqueta + valor). Declarada a nivel de módulo para no recrearla en cada render.
function DocField({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.fieldRow}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <Text style={styles.fieldValue}>{value}</Text>
    </View>
  );
}

export function ClaimPdfSheet({ visible, onClose, detail }: { visible: boolean; onClose: () => void; detail: ProductDetail }) {
  const flash = useToastStore((s) => s.flash);
  const today = useToday();

  const share = () => {
    onClose();
    flash(`garantia-${detail.productId}.pdf listo para compartir`);
  };

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <Text style={styles.title}>Documento de reclamo</Text>

      <View style={styles.doc}>
        <View style={styles.docHead}>
          <Text style={styles.docTitle}>Solicitud de garantía</Text>
          <Text style={styles.docDate}>{formatDate(today).toUpperCase()}</Text>
        </View>
        <View style={styles.fields}>
          <DocField label="Producto" value={detail.product} />
          <DocField label="Tienda" value={detail.store} />
          <DocField label="Fecha compra" value={detail.dateFmt} />
          <DocField label="Precio" value={detail.priceFmt} />
          <DocField label="Garantía hasta" value={`${detail.endFmt} (${detail.statusLabel})`} />
          <DocField label="Cobertura" value={detail.coverage} />
        </View>
        <View style={styles.annex}>
          <View style={styles.receiptThumb} />
          <Text style={styles.annexText}>Anexo: {detail.receiptName}</Text>
        </View>
      </View>

      <PrimaryButton icon="share-outline" label="Compartir PDF" onPress={share} style={{ height: 52 }} />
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
  doc: {
    backgroundColor: '#fff',
    borderRadius: 6,
    padding: 18,
    gap: 12,
    shadowColor: 'rgba(27,26,23,0.12)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 18,
    elevation: 4,
  },
  docHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    borderBottomWidth: 2,
    borderBottomColor: Palette.ink,
    paddingBottom: 8,
  },
  docTitle: {
    fontFamily: Font.display,
    fontWeight: '700',
    fontSize: 15,
    color: Palette.ink,
  },
  docDate: {
    fontFamily: Font.mono,
    fontSize: 9,
    color: Palette.ink,
  },
  fields: {
    gap: 5,
  },
  fieldRow: {
    flexDirection: 'row',
    gap: 14,
  },
  fieldLabel: {
    fontFamily: Font.mono,
    fontSize: 10.5,
    color: Palette.textSecondary,
    width: 92,
  },
  fieldValue: {
    fontFamily: Font.mono,
    fontSize: 10.5,
    color: Palette.ink,
    flex: 1,
  },
  annex: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-end',
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 10,
  },
  receiptThumb: {
    width: 54,
    height: 72,
    backgroundColor: '#F7F5EF',
    borderWidth: 1,
    borderColor: '#e5e2da',
  },
  annexText: {
    fontFamily: Font.mono,
    fontSize: 9,
    color: Palette.textSecondary,
  },
});
