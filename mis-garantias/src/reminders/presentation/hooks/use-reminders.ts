// Hooks de React Query para recordatorios de una garantía. Alimentan los interruptores de avisos del detalle.

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useUseCases } from '@/shared/presentation/composition/container-context';
import { queryKeys } from '@/shared/presentation/query/keys';
import type { CreateReminderInput } from '@/reminders/application/use-cases/create-reminder.use-case';

export function useRemindersByWarranty(warrantyId: string | undefined) {
  const { reminders } = useUseCases();
  return useQuery({
    queryKey: queryKeys.remindersByWarranty(warrantyId ?? ''),
    queryFn: () => reminders.listByWarranty.execute(warrantyId as string),
    enabled: !!warrantyId,
  });
}

export function useCreateReminder() {
  const { reminders } = useUseCases();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateReminderInput) => reminders.create.execute(input),
    onSuccess: (reminder) => {
      qc.invalidateQueries({ queryKey: queryKeys.remindersByWarranty(reminder.warrantyId) });
    },
  });
}

export function useDeleteReminder(warrantyId: string | undefined) {
  const { reminders } = useUseCases();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => reminders.delete.execute(id),
    onSuccess: () => {
      if (warrantyId) qc.invalidateQueries({ queryKey: queryKeys.remindersByWarranty(warrantyId) });
    },
  });
}
