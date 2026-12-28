// Hooks de React Query para categorías. La lista alimenta los chips de filtro y el selector del formulario.

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useUseCases } from '@/shared/presentation/composition/container-context';
import { queryKeys } from '@/shared/presentation/query/keys';
import type { CreateCategoryData } from '@/categories/domain/entities/category.entity';

export function useCategories() {
  const { categories } = useUseCases();
  return useQuery({
    queryKey: queryKeys.categories,
    queryFn: () => categories.list.execute(),
  });
}

export function useCreateCategory() {
  const { categories } = useUseCases();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateCategoryData) => categories.create.execute(input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.categories });
    },
  });
}
