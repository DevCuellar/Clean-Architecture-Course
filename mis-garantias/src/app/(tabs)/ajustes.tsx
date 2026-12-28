// Pantalla AJUSTES: preferencias (moneda, tema), valores por defecto de nuevas compras (meses, avisos) y la
// sección de datos (respaldo / restaurar / datos de ejemplo). La moneda, el tema y los avisos se guardan en el
// singleton Settings vía React Query; los meses por defecto viven en un store de preferencias de UI.

import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';

import { Screen } from '@/shared/presentation/components/garantias/screen';
import { Segmented } from '@/shared/presentation/components/garantias/segmented';
import { Toggle } from '@/shared/presentation/components/garantias/toggle';
import { SettingRow } from '@/settings/presentation/components/setting-row';
import { DataButton } from '@/settings/presentation/components/data-button';
import { useSettings, useSaveSettings } from '@/settings/presentation/hooks/use-settings';
import { usePreferencesStore } from '@/shared/presentation/stores/preferences-store';
import { useToastStore } from '@/shared/presentation/stores/toast-store';
import { useContainer } from '@/shared/presentation/composition/container-context';
import { usePurchaseRows } from '@/products/presentation/hooks/use-purchase-rows';
import { reseedSampleData } from '@/shared/infraestructure/database/seed';
import { formatAmount } from '@/shared/presentation/lib/format';
import { Font, Palette } from '@/shared/presentation/constants/garantias-theme';
import type { CurrencyCode } from '@/shared/domain/value-objects/currency-code';
import type { CreateSettingsData, Theme } from '@/settings/domain/entities/settings.entity';

const CURRENCY_OPTIONS: { value: CurrencyCode; label: string }[] = [
  { value: 'CLP', label: 'CLP' },
  { value: 'USD', label: 'USD' },
  { value: 'EUR', label: 'EUR' },
  { value: 'MXN', label: 'MXN' },
];

const LOCALE_BY_CURRENCY: Record<string, string> = { CLP: 'es-CL', USD: 'en-US', EUR: 'es-ES', MXN: 'es-MX' };

const THEME_OPTIONS: { value: Theme; label: string }[] = [
  { value: 'light', label: 'Claro' },
  { value: 'dark', label: 'Oscuro' },
];

const MONTHS_OPTIONS = [6, 12, 24, 36].map((v) => ({ value: v, label: `${v} meses` }));

export default function AjustesScreen() {
  const { data: settings } = useSettings();
  const saveSettings = useSaveSettings();
  const { defaultWarrantyMonths, setDefaultWarrantyMonths } = usePreferencesStore();
  const flash = useToastStore((s) => s.flash);
  const container = useContainer();
  const queryClient = useQueryClient();
  const { rows } = usePurchaseRows();

  const currencySample = useMemo(
    () => formatAmount(1299990, settings?.currency ?? 'CLP'),
    [settings?.currency],
  );

  if (!settings) return <Screen><Text /></Screen>;

  // Construye el objeto completo de Settings aplicando un cambio parcial y lo persiste.
  const patch = (changes: Partial<CreateSettingsData>) => {
    const next: CreateSettingsData = {
      currency: settings.currency,
      locale: settings.locale,
      reminderOffsetsDays: [...settings.reminderOffsetsDays],
      notificationsEnabled: settings.notificationsEnabled,
      theme: settings.theme,
      expiringThresholdDays: settings.expiringThresholdDays,
      ...changes,
    };
    saveSettings.mutate(next);
  };

  const toggleReminder = (offset: number) => {
    const current = settings.reminderOffsetsDays;
    const next = current.includes(offset) ? current.filter((o) => o !== offset) : [...current, offset].sort((a, b) => b - a);
    patch({ reminderOffsetsDays: next });
  };

  const restoreSample = async () => {
    await reseedSampleData(container);
    await queryClient.invalidateQueries();
    flash('Datos de ejemplo restaurados');
  };

  return (
    <Screen contentStyle={styles.content}>
      <Text style={styles.title}>Ajustes</Text>

      {/* Preferencias */}
      <View style={styles.group}>
        <Text style={styles.groupLabel}>Preferencias</Text>
        <View style={styles.card}>
          <SettingRow title="Moneda" trailing={currencySample} divider>
            <Segmented
              options={CURRENCY_OPTIONS}
              value={settings.currency}
              onChange={(currency) => patch({ currency, locale: LOCALE_BY_CURRENCY[currency] ?? settings.locale })}
              trackColor={Palette.segmentTrackAlt}
            />
          </SettingRow>
          <SettingRow title="Tema">
            <Segmented
              options={THEME_OPTIONS}
              value={settings.theme === 'dark' ? 'dark' : 'light'}
              onChange={(theme) => patch({ theme })}
              trackColor={Palette.segmentTrackAlt}
            />
          </SettingRow>
        </View>
      </View>

      {/* Nuevas compras */}
      <View style={styles.group}>
        <Text style={styles.groupLabel}>Nuevas compras</Text>
        <View style={styles.card}>
          <SettingRow title="Garantía por defecto" divider>
            <Segmented
              options={MONTHS_OPTIONS}
              value={defaultWarrantyMonths}
              onChange={setDefaultWarrantyMonths}
              trackColor={Palette.segmentTrackAlt}
            />
          </SettingRow>
          {[30, 7].map((offset, index) => (
            <View key={offset} style={[styles.reminderRow, index === 0 && styles.reminderDivider]}>
              <View style={styles.reminderText}>
                <Text style={styles.reminderTitle}>Avisar {offset} días antes</Text>
                <Text style={styles.reminderDetail}>Antes de que venza la garantía</Text>
              </View>
              <Toggle on={settings.reminderOffsetsDays.includes(offset)} onPress={() => toggleReminder(offset)} />
            </View>
          ))}
        </View>
      </View>

      {/* Datos */}
      <View style={styles.group}>
        <Text style={styles.groupLabel}>Tus datos</Text>
        <View style={styles.card}>
          <DataButton icon="cloud-upload-outline" label="Crear respaldo" trailing={`${rows.length} compras`} divider onPress={() => flash('Respaldo exportado · ' + rows.length + ' compras')} />
          <DataButton icon="cloud-download-outline" label="Restaurar respaldo…" divider onPress={() => flash('Selecciona un archivo de respaldo')} />
          <DataButton icon="refresh-outline" label="Restaurar datos de ejemplo" destructive onPress={restoreSample} />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: 20 },
  title: {
    fontFamily: Font.display,
    fontWeight: '700',
    fontSize: 34,
    lineHeight: 36,
    letterSpacing: -0.7,
    color: Palette.ink,
  },
  group: { gap: 10 },
  groupLabel: {
    fontFamily: Font.mono,
    fontWeight: '500',
    fontSize: 11,
    color: Palette.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.7,
  },
  card: {
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    borderRadius: 18,
  },
  reminderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 13,
    paddingHorizontal: 14,
  },
  reminderDivider: {
    borderBottomWidth: 1,
    borderBottomColor: Palette.divider,
  },
  reminderText: { flex: 1, gap: 2 },
  reminderTitle: {
    fontFamily: Font.sans,
    fontSize: 15,
    fontWeight: '500',
    color: Palette.ink,
  },
  reminderDetail: {
    fontFamily: Font.sans,
    fontSize: 12.5,
    color: Palette.textSecondary,
  },
});
