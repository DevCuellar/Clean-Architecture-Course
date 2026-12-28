// Pantalla DETALLE de una compra: cabecera (volver / eliminar), datos del producto, tarjeta de garantía con la
// línea de tiempo, recibo, avisos y acciones (extender / exportar PDF). Compone módulos (producto, garantías,
// recordatorios, adjuntos) vía `useProductDetail`; los sheets de extender y PDF se controlan con estado local.

import { useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { WarrantyTimelineCard } from '@/warranties/presentation/components/warranty-timeline-card';
import { WarrantyRemindersCard } from '@/reminders/presentation/components/warranty-reminders-card';
import { ExtendWarrantySheet } from '@/warranties/presentation/components/extend-warranty-sheet';
import { ClaimPdfSheet } from '@/warranties/presentation/components/claim-pdf-sheet';
import { DashedButton } from '@/shared/presentation/components/garantias/dashed-button';
import { Icon } from '@/shared/presentation/components/garantias/icon';
import { PrimaryButton } from '@/shared/presentation/components/garantias/primary-button';
import { useProductDetail } from '@/warranties/presentation/hooks/use-product-detail';
import { useDeleteProduct } from '@/products/presentation/hooks/use-products';
import { useToastStore } from '@/shared/presentation/stores/toast-store';
import { Font, Palette } from '@/shared/presentation/constants/garantias-theme';

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { detail } = useProductDetail(id);
  const deleteProduct = useDeleteProduct();
  const flash = useToastStore((s) => s.flash);
  const [sheet, setSheet] = useState<'extend' | 'pdf' | null>(null);

  if (!detail) {
    return <View style={styles.root} />;
  }

  const onDelete = () => {
    deleteProduct.mutate(detail.productId, {
      onSuccess: () => {
        flash('Compra eliminada');
        router.back();
      },
    });
  };

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Cabecera */}
        <View style={styles.headerRow}>
          <Pressable style={styles.backButton} onPress={() => router.back()}>
            <Icon name="chevron-back" size={18} color={Palette.ink} />
            <Text style={styles.backText}>Volver</Text>
          </Pressable>
          <Pressable style={styles.deleteButton} onPress={onDelete}>
            <Icon name="trash-outline" size={15} color={Palette.redInk} />
            <Text style={styles.delete}>Eliminar</Text>
          </Pressable>
        </View>

        {/* Info del producto */}
        <View style={styles.info}>
          <Text style={styles.breadcrumb}>{`${detail.category} · ${detail.store}`}</Text>
          <Text style={styles.productName}>{detail.product}</Text>
          <Text style={styles.priceDate}>{`${detail.priceFmt} · ${detail.dateFmt}`}</Text>
        </View>

        {/* Garantía */}
        <WarrantyTimelineCard detail={detail} onExtend={() => setSheet('extend')} />

        {/* Recibo */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Recibo</Text>
          {detail.hasReceipt ? (
            <View style={styles.receiptCard}>
              <View style={styles.receiptThumb} />
              <View style={styles.receiptText}>
                <Text style={styles.receiptName}>{detail.receiptName}</Text>
                <Text style={styles.receiptStorage}>Guardado en {detail.storageLabel}</Text>
              </View>
            </View>
          ) : (
            <DashedButton icon="camera-outline" label="Sin recibo · Adjuntar foto" onPress={() => flash('Adjuntar recibo no disponible en esta demo')} style={styles.attach} />
          )}
        </View>

        {/* Avisos */}
        {detail.effectiveWarrantyId && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Avisos antes del vencimiento</Text>
            <WarrantyRemindersCard warrantyId={detail.effectiveWarrantyId} endDate={detail.endDate} />
          </View>
        )}

        <PrimaryButton icon="document-text-outline" label="Exportar PDF para reclamo" onPress={() => setSheet('pdf')} />
      </ScrollView>

      <ExtendWarrantySheet visible={sheet === 'extend'} onClose={() => setSheet(null)} detail={detail} />
      <ClaimPdfSheet visible={sheet === 'pdf'} onClose={() => setSheet(null)} detail={detail} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Palette.bg,
  },
  content: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 40,
    gap: 16,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 40,
    paddingLeft: 10,
    paddingRight: 14,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.borderStrong,
    borderRadius: 999,
  },
  backText: {
    fontFamily: Font.sans,
    fontSize: 14,
    color: Palette.ink,
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  delete: {
    fontFamily: Font.sans,
    fontSize: 14,
    color: Palette.redInk,
  },
  info: { gap: 6 },
  breadcrumb: {
    fontFamily: Font.mono,
    fontWeight: '500',
    fontSize: 12,
    color: Palette.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.7,
  },
  productName: {
    fontFamily: Font.display,
    fontWeight: '700',
    fontSize: 30,
    lineHeight: 32,
    letterSpacing: -0.6,
    color: Palette.ink,
  },
  priceDate: {
    fontFamily: Font.mono,
    fontWeight: '500',
    fontSize: 18,
    color: Palette.textTertiary,
  },
  section: { gap: 10 },
  sectionLabel: {
    fontFamily: Font.mono,
    fontWeight: '500',
    fontSize: 11,
    color: Palette.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.7,
  },
  receiptCard: {
    flexDirection: 'row',
    gap: 14,
    alignItems: 'center',
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    borderRadius: 18,
    padding: 12,
  },
  receiptThumb: {
    width: 74,
    height: 96,
    backgroundColor: '#fff',
    transform: [{ rotate: '-3deg' }],
    shadowColor: 'rgba(0,0,0,0.12)',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 2,
  },
  receiptText: { gap: 3, flex: 1 },
  receiptName: {
    fontFamily: Font.sans,
    fontSize: 14,
    fontWeight: '500',
    color: Palette.ink,
  },
  receiptStorage: {
    fontFamily: Font.sans,
    fontSize: 12.5,
    color: Palette.textSecondary,
  },
  attach: {
    height: undefined,
    paddingVertical: 20,
    borderRadius: 18,
  },
});
