// Tarjeta "Avisos antes del vencimiento" del detalle: un interruptor por cada desfase configurado (30, 7 días).
// El estado de cada aviso se deriva de si existe un Reminder programado para esa garantía y ese desfase.
// Activar crea el recordatorio (caso de uso); desactivar lo borra. Las fechas ya pasadas no se pueden activar.

import { StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/shared/presentation/components/garantias/icon';
import { Toggle } from '@/shared/presentation/components/garantias/toggle';
import { useRemindersByWarranty, useCreateReminder, useDeleteReminder } from '@/reminders/presentation/hooks/use-reminders';
import { useSettings } from '@/settings/presentation/hooks/use-settings';
import { useToday } from '@/shared/presentation/composition/container-context';
import { useToastStore } from '@/shared/presentation/stores/toast-store';
import { formatDate } from '@/shared/presentation/lib/format';
import { Font, Palette } from '@/shared/presentation/constants/garantias-theme';
import { compareIsoDate, subtractDays, type IsoDate } from '@/shared/domain/value-objects/iso-date';

export function WarrantyRemindersCard({ warrantyId, endDate }: { warrantyId: string; endDate: IsoDate }) {
  const { data: settings } = useSettings();
  const { data: reminders = [] } = useRemindersByWarranty(warrantyId);
  const today = useToday();
  const createReminder = useCreateReminder();
  const deleteReminder = useDeleteReminder(warrantyId);
  const flash = useToastStore((s) => s.flash);

  const offsets = settings?.reminderOffsetsDays ?? [30, 7];

  return (
    <View style={styles.card}>
      {offsets.map((offset, index) => {
        const fireAt = subtractDays(endDate, offset);
        const past = compareIsoDate(fireAt, today) < 0;
        const existing = reminders.find((r) => r.offsetDays === offset && r.status === 'scheduled');
        const on = !!existing && !past;

        const detail = past
          ? `Fecha pasada · ${formatDate(fireAt)}`
          : on
            ? `Programado para el ${formatDate(fireAt)}`
            : 'Desactivado';

        const toggle = () => {
          if (past) {
            flash('Esa fecha ya pasó');
            return;
          }
          if (existing) {
            deleteReminder.mutate(existing.id);
            flash('Aviso cancelado');
          } else {
            createReminder.mutate({ warrantyId, offsetDays: offset });
            flash(`Aviso programado · ${formatDate(fireAt)}`);
          }
        };

        return (
          <View key={offset} style={[styles.row, index < offsets.length - 1 && styles.divider]}>
            <Icon name={on ? 'notifications' : 'notifications-outline'} size={18} color={on ? Palette.green : Palette.textSecondary} />
            <View style={styles.text}>
              <Text style={styles.title}>{offset} días antes</Text>
              <Text style={styles.detail}>{detail}</Text>
            </View>
            <Toggle on={on} onPress={toggle} />
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.border,
    borderRadius: 18,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 13,
    paddingHorizontal: 14,
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: Palette.divider,
  },
  text: { flex: 1, gap: 2 },
  title: {
    fontFamily: Font.sans,
    fontSize: 15,
    fontWeight: '500',
    color: Palette.ink,
  },
  detail: {
    fontFamily: Font.mono,
    fontSize: 12,
    color: Palette.textSecondary,
  },
});
