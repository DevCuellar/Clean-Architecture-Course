// Hooks de React Query para productos. Envuelven los casos de uso de la capa de aplicación: la query cachea la
// lectura y las mutaciones invalidan la caché afectada. La UI consume estos hooks y nunca toca el repositorio.

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useUseCases } from '@/shared/presentation/composition/container-context';
import { queryKeys } from '@/shared/presentation/query/keys';
import type { CreateProductData } from '@/products/domain/entities/product.entity';

export function useProducts() {
  const { products } = useUseCases();
  return useQuery({
    queryKey: queryKeys.products,
    queryFn: () => products.list.execute(),
  });
}

export function useProduct(id: string | undefined) {
  const { products } = useUseCases();
  return useQuery({
    queryKey: queryKeys.product(id ?? ''),
    queryFn: () => products.findById.execute(id as string),
    enabled: !!id,
  });
}

export function useCreateProduct() {
  const { products } = useUseCases();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateProductData) => products.create.execute(input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.products });
    },
  });
}

export function useDeleteProduct() {
  const { products } = useUseCases();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => products.delete.execute(id),
    onSuccess: () => {
      // Borrar un producto borra en cascada sus garantías/recordatorios/adjuntos: refrescamos todo lo derivado.
      qc.invalidateQueries({ queryKey: queryKeys.products });
      qc.invalidateQueries({ queryKey: queryKeys.warranties });
    },
  });
}
