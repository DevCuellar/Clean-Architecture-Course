// Store de Zustand para el toast efímero (mensajes tipo "Compra guardada"). Es estado de interacción puro, no
// dato de servidor, por eso vive en Zustand y no en React Query. Replica el comportamiento del prototipo:
// el mensaje se auto-descarta a los 2600 ms.

import { create } from 'zustand';

interface ToastState {
  message: string | null;
  flash: (message: string) => void;
  dismiss: () => void;
}

let timer: ReturnType<typeof setTimeout> | null = null;

export const useToastStore = create<ToastState>((set) => ({
  message: null,
  flash: (message) => {
    if (timer) clearTimeout(timer);
    set({ message });
    timer = setTimeout(() => set({ message: null }), 2600);
  },
  dismiss: () => {
    if (timer) clearTimeout(timer);
    set({ message: null });
  },
}));
