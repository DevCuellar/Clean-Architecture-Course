// Store de Zustand con los filtros de la pantalla Compras (texto, categoría, tienda, estado). Es estado de UI,
// no dato de servidor: vive en Zustand para que la búsqueda y los chips compartan una única fuente de verdad y
// se pueda limpiar de golpe. El filtrado real se aplica en presentación sobre las filas derivadas.

import { create } from 'zustand';

import type { WarrantyStatus } from '@/warranties/domain/entities/warranty.entity';

export type StatusFilter = 'all' | WarrantyStatus;

interface SearchState {
  query: string;
  categoryId: string | 'all';
  storeId: string | 'all';
  status: StatusFilter;
  setQuery: (query: string) => void;
  setCategory: (categoryId: string | 'all') => void;
  setStore: (storeId: string | 'all') => void;
  setStatus: (status: StatusFilter) => void;
  clearFilters: () => void;
  hasFilters: () => boolean;
}

export const useSearchStore = create<SearchState>((set, get) => ({
  query: '',
  categoryId: 'all',
  storeId: 'all',
  status: 'all',
  setQuery: (query) => set({ query }),
  setCategory: (categoryId) => set({ categoryId }),
  setStore: (storeId) => set({ storeId }),
  setStatus: (status) => set({ status }),
  clearFilters: () => set({ query: '', categoryId: 'all', storeId: 'all', status: 'all' }),
  hasFilters: () => {
    const { query, categoryId, storeId, status } = get();
    return !!query || categoryId !== 'all' || storeId !== 'all' || status !== 'all';
  },
}));
