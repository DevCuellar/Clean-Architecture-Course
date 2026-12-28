// Cliente de React Query (TanStack Query) para toda la app. Centraliza aquí la configuración por defecto de
// las queries (caché, reintentos) para que todos los hooks de datos compartan la misma política. React Query
// cachea el resultado de los casos de uso de lectura y coordina su invalidación tras las mutaciones.

import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Los datos viven en SQLite local: no cambian por su cuenta, así que un staleTime alto evita refetches
      // innecesarios. La invalidación explícita tras cada mutación mantiene la UI al día.
      staleTime: 1000 * 60 * 5,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});
