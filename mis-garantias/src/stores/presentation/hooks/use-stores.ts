// Hooks de React Query para tiendas. La lista alimenta los chips de filtro de Compras y el autocompletado.

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useUseCases } from '@/shared/presentation/composition/container-context';
import { queryKeys } from '@/shared/presentation/query/keys';
import type { CreateStoreData } from '@/stores/domain/entities/store.entity';

export function useStores() {
  const { stores } = useUseCases();
  return useQuery({
    queryKey: queryKeys.stores,
    queryFn: () => stores.list.execute(),
  });
}

export function useCreateStore() {
  const { stores } = useUseCases();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateStoreData) => stores.create.execute(input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.stores });
    },
  });
}
