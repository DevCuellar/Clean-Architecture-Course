// Hooks de React Query para garantías. `useWarranties` trae todas de una vez (para el dashboard, evitando N+1)
// y la UI las agrupa por producto en memoria. Crear/extender una garantía invalida tanto la lista de garantías
// como la de productos, porque cambia el estado agregado (vigente/por vencer/vencida) que muestra la UI.

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useUseCases } from '@/shared/presentation/composition/container-context';
import { queryKeys } from '@/shared/presentation/query/keys';
import type { CreateWarrantyInput } from '@/warranties/application/use-cases/create-warranty.use-case';

export function useWarranties() {
  const { warranties } = useUseCases();
  return useQuery({
    queryKey: queryKeys.warranties,
    queryFn: () => warranties.list.execute(),
  });
}

export function useWarrantiesByProduct(productId: string | undefined) {
  const { warranties } = useUseCases();
  return useQuery({
    queryKey: queryKeys.warrantiesByProduct(productId ?? ''),
    queryFn: () => warranties.listByProduct.execute(productId as string),
    enabled: !!productId,
  });
}

export function useCreateWarranty() {
  const { warranties } = useUseCases();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateWarrantyInput) => warranties.create.execute(input),
    onSuccess: (warranty) => {
      qc.invalidateQueries({ queryKey: queryKeys.warranties });
      qc.invalidateQueries({ queryKey: queryKeys.warrantiesByProduct(warranty.productId) });
      qc.invalidateQueries({ queryKey: queryKeys.products });
    },
  });
}
