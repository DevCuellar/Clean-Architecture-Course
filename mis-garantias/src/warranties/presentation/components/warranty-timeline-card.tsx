// Tarjeta de la garantía en el detalle: fecha de vencimiento + estado, la línea de tiempo con segmentos
// (fábrica + extensiones) y el marcador HOY, la frase de cobertura restante, el desglose de segmentos y el
// botón para extender. Recibe el detalle ya derivado (useProductDetail); solo pinta.

import { StyleSheet, Text, View } from 'react-native';

import { StatusBadge } from '@/shared/presentation/components/garantias/status-badge';
import { Font, Palette } from '@/shared/presentation/constants/garantias-theme';
import { DashedButton } from '@/shared/presentation/components/garantias/dashed-button';
import type { ProductDetail } from '@/warranties/presentation/hooks/use-product-detail';

export function WarrantyTimelineCard({ detail, onExtend }: { detail: ProductDetail; onExtend: () => void }) {
  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <View style={styles.headLeft}>
          <Text style={styles.endLabel}>Vence el</Text>
          <Text style={styles.endValue}>{detail.endFmt}</Text>
        </View>
        <StatusBadge label={detail.statusLabel} fg={detail.statusFg} bg={detail.statusBg} />
      </View>

      {/* Línea de tiempo con marcador HOY */}
      <View style={styles.timelineWrap}>
        <Text style={[styles.todayLabel, { left: detail.todayPct }]}>HOY</Text>
        <View style={[styles.todayLine, { left: detail.todayPct }]} />
        <View style={styles.timeline}>
          {detail.segments.map((segment) => (
            <View key={segment.warrantyId} style={{ flex: segment.months, backgroundColor: segment.color, borderRadius: 4 }} />
          ))}
        </View>
      </View>

      <Text style={styles.dueLong}>{detail.dueLong}</Text>

      {/* Desglose de segmentos */}
      <View style={styles.segments}>
        {detail.segments.map((segment) => (
          <View key={segment.warrantyId} style={styles.segmentRow}>
            <View style={[styles.segmentDot, { backgroundColor: segment.color }]} />
            <View style={styles.segmentText}>
              <Text style={styles.segmentLabel}>{segment.label}</Text>
              <Text style={styles.segmentRange}>{segment.range}</Text>
            </View>
            <Text style={styles.segmentMonths}>+{segment.months} m</Text>
          </View>
        ))}
      </View>

      <DashedButton icon="add" label="Extender garantía" onPress={onExtend} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    borderRadius: 20,
    padding: 18,
    gap: 14,
  },
  head: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 10,
  },
  headLeft: { gap: 4 },
  endLabel: {
    fontFamily: Font.sans,
    fontSize: 13,
    color: Palette.textSecondary,
  },
  endValue: {
    fontFamily: Font.display,
    fontWeight: '600',
    fontSize: 22,
    color: Palette.ink,
  },
  timelineWrap: {
    paddingTop: 14,
    position: 'relative',
  },
  todayLabel: {
    position: 'absolute',
    top: 0,
    marginLeft: -12,
    fontFamily: Font.mono,
    fontWeight: '500',
    fontSize: 10,
    color: Palette.ink,
  },
  todayLine: {
    position: 'absolute',
    top: 13,
    bottom: -4,
    width: 2,
    marginLeft: -1,
    backgroundColor: Palette.ink,
    zIndex: 1,
  },
  timeline: {
    flexDirection: 'row',
    gap: 3,
    height: 12,
  },
  dueLong: {
    fontFamily: Font.mono,
    fontSize: 13,
    color: Palette.textTertiary,
  },
  segments: {
    borderTopWidth: 1,
    borderTopColor: Palette.border,
  },
  segmentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: Palette.divider,
  },
  segmentDot: {
    width: 10,
    height: 10,
    borderRadius: 3,
  },
  segmentText: { flex: 1, gap: 1 },
  segmentLabel: {
    fontFamily: Font.sans,
    fontSize: 14,
    fontWeight: '500',
    color: Palette.ink,
  },
  segmentRange: {
    fontFamily: Font.mono,
    fontSize: 12,
    color: Palette.textSecondary,
  },
  segmentMonths: {
    fontFamily: Font.mono,
    fontWeight: '500',
    fontSize: 13,
    color: Palette.ink,
  },
});
