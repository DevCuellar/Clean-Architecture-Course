// Pantalla RESUMEN (dashboard): la vista de inicio del prototipo. Muestra el dinero protegido, el reparto de
// estados, dos indicadores (vencen este mes / avisos próximos) y los próximos vencimientos. Compone datos de
// varios módulos a través de `usePurchaseRows` + `summarize`; no contiene lógica de dominio.

import { useMemo } from 'react';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/shared/presentation/components/garantias/screen';
import { PurchaseRow } from '@/products/presentation/components/purchase-row';
import { usePurchaseRows } from '@/products/presentation/hooks/use-purchase-rows';
import { summarize } from '@/products/presentation/lib/summary';
import { useSettings } from '@/settings/presentation/hooks/use-settings';
import { useToday } from '@/shared/presentation/composition/container-context';
import { formatDate, formatMoney } from '@/shared/presentation/lib/format';
import { Font, Palette } from '@/shared/presentation/constants/garantias-theme';

export default function ResumenScreen() {
  const router = useRouter();
  const today = useToday();
  const { rows } = usePurchaseRows();
  const { data: settings } = useSettings();

  const summary = useMemo(
    () => summarize(rows, today, settings?.reminderOffsetsDays ?? [30, 7]),
    [rows, today, settings?.reminderOffsetsDays],
  );

  const currency = settings?.currency ?? 'CLP';
  const upcoming = useMemo(
    () => rows.filter((r) => r.daysLeft >= 0).sort((a, b) => a.daysLeft - b.daysLeft).slice(0, 5),
    [rows],
  );

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={styles.dateLabel}>{formatDate(today).toUpperCase()}</Text>
        <Text style={styles.title}>Tus garantías</Text>
      </View>

      {/* Tarjeta oscura: dinero protegido + barra de estados */}
      <View style={styles.protectedCard}>
        <Text style={styles.protectedLabel}>Dinero protegido</Text>
        <Text style={styles.protectedAmount}>{formatMoney({ amountCents: summary.protectedCents, currency }, currency)}</Text>
        <Text style={styles.protectedSub}>
          en {summary.active + summary.expiring} garantías activas de {summary.total} compras
        </Text>
        <View style={styles.statusBar}>
          <View style={{ flex: Math.max(summary.active, 0.0001), backgroundColor: Palette.greenSoft }} />
          <View style={{ flex: Math.max(summary.expiring, 0.0001), backgroundColor: Palette.amber }} />
          <View style={{ flex: Math.max(summary.expired, 0.0001), backgroundColor: Palette.red }} />
        </View>
        <View style={styles.legend}>
          <Text style={styles.legendItem}>● {summary.active} vigentes</Text>
          <Text style={[styles.legendItem, { color: Palette.amber }]}>● {summary.expiring} por vencer</Text>
          <Text style={[styles.legendItem, { color: Palette.red }]}>● {summary.expired} vencidas</Text>
        </View>
      </View>

      {/* Dos indicadores */}
      <View style={styles.statRow}>
        <View style={styles.statCard}>
          <Text style={[styles.statNumber, { color: Palette.amberInk }]}>{summary.thisMonth}</Text>
          <Text style={styles.statCaption}>vencen este mes</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{summary.remindersNext}</Text>
          <Text style={styles.statCaption}>avisos en los próximos 30 días</Text>
        </View>
      </View>

      {/* Próximos vencimientos */}
      <View style={styles.sectionHead}>
        <Text style={styles.sectionTitle}>Próximos vencimientos</Text>
        <Pressable onPress={() => router.navigate('/compras')}>
          <Text style={styles.link}>Ver todas</Text>
        </Pressable>
      </View>

      <View style={styles.listCard}>
        {upcoming.map((row, index) => (
          <PurchaseRow
            key={row.productId}
            row={row}
            variant="list"
            showDivider={index < upcoming.length - 1}
            subtitle={`${row.storeName} · vence ${row.endFmt}`}
            onPress={() => router.push({ pathname: '/producto/[id]', params: { id: row.productId } })}
          />
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: 2 },
  dateLabel: {
    fontFamily: Font.mono,
    fontWeight: '500',
    fontSize: 12,
    color: Palette.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.7,
  },
  title: {
    fontFamily: Font.display,
    fontWeight: '700',
    fontSize: 34,
    lineHeight: 36,
    letterSpacing: -0.7,
    color: Palette.ink,
  },
  protectedCard: {
    backgroundColor: Palette.ink,
    borderRadius: 22,
    padding: 20,
    gap: 14,
  },
  protectedLabel: {
    fontFamily: Font.mono,
    fontWeight: '500',
    fontSize: 12,
    color: Palette.mutedOnDark2,
    textTransform: 'uppercase',
    letterSpacing: 0.7,
  },
  protectedAmount: {
    fontFamily: Font.mono,
    fontWeight: '500',
    fontSize: 40,
    lineHeight: 40,
    letterSpacing: -1.2,
    color: Palette.inkInverse,
  },
  protectedSub: {
    fontFamily: Font.sans,
    fontSize: 14,
    color: Palette.mutedOnDark,
  },
  statusBar: {
    flexDirection: 'row',
    height: 8,
    borderRadius: 8,
    overflow: 'hidden',
    gap: 2,
  },
  legend: {
    flexDirection: 'row',
    gap: 14,
    flexWrap: 'wrap',
  },
  legendItem: {
    fontFamily: Font.mono,
    fontSize: 12,
    color: Palette.mutedOnDark,
  },
  statRow: {
    flexDirection: 'row',
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    borderRadius: 18,
    padding: 16,
    gap: 6,
  },
  statNumber: {
    fontFamily: Font.mono,
    fontWeight: '500',
    fontSize: 32,
    lineHeight: 32,
    color: Palette.ink,
  },
  statCaption: {
    fontFamily: Font.sans,
    fontSize: 13,
    color: Palette.textTertiary,
  },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontFamily: Font.display,
    fontWeight: '600',
    fontSize: 19,
    color: Palette.ink,
  },
  link: {
    fontFamily: Font.sans,
    fontSize: 14,
    color: Palette.green,
    fontWeight: '500',
  },
  listCard: {
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    borderRadius: 18,
    overflow: 'hidden',
  },
});
