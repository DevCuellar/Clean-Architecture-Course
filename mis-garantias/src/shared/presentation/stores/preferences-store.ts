// Store de Zustand con preferencias de UI que no forman parte del singleton Settings del dominio: por ahora,
// los meses de garantía por defecto que propone el formulario de nueva compra. Es estado de interacción, de ahí
// que viva en Zustand y no en la base de datos.

import { create } from 'zustand';

interface PreferencesState {
  defaultWarrantyMonths: number;
  setDefaultWarrantyMonths: (months: number) => void;
}

export const usePreferencesStore = create<PreferencesState>((set) => ({
  defaultWarrantyMonths: 12,
  setDefaultWarrantyMonths: (defaultWarrantyMonths) => set({ defaultWarrantyMonths }),
}));
