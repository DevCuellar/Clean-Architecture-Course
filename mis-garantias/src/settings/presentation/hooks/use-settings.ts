// Hooks de React Query para la configuración singleton. Guardar la configuración invalida su query para que
// moneda, tema y umbrales se reflejen al instante en toda la app.

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useUseCases } from '@/shared/presentation/composition/container-context';
import { queryKeys } from '@/shared/presentation/query/keys';
import type { CreateSettingsData } from '@/settings/domain/entities/settings.entity';

export function useSettings() {
  const { settings } = useUseCases();
  return useQuery({
    queryKey: queryKeys.settings,
    queryFn: () => settings.get.execute(),
  });
}

export function useSaveSettings() {
  const { settings } = useUseCases();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateSettingsData) => settings.save.execute(input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.settings });
    },
  });
}
