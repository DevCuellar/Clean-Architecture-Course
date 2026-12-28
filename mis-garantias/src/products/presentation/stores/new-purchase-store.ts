// Store de Zustand para el flujo de "Nueva compra" (FAB +). Guarda el paso actual del asistente (fuente /
// cámara / galería / leyendo / formulario), los campos del formulario y los errores de validación. Es estado
// de interacción del asistente; la validación definitiva y la persistencia las hace el caso de uso de dominio.

import { create } from 'zustand';

export type NewPurchaseStep = 'fuente' | 'camara' | 'galeria' | 'leyendo' | 'form';

export interface NewPurchaseForm {
  product: string;
  store: string;
  date: string;
  price: string;
  categoryId: string;
  months: number;
  receipt: boolean;
  receiptUri?: string;
  receiptName?: string;
  receiptMime?: string;
  receiptSize?: number;
}

export type NewPurchaseErrors = Partial<Record<keyof NewPurchaseForm, string>>;

const emptyForm = (): NewPurchaseForm => ({
  product: '',
  store: '',
  date: '',
  price: '',
  categoryId: '',
  months: 12,
  receipt: false,
  receiptUri: undefined,
  receiptName: undefined,
  receiptMime: undefined,
  receiptSize: undefined,
});

interface NewPurchaseState {
  step: NewPurchaseStep;
  form: NewPurchaseForm;
  errors: NewPurchaseErrors;
  aiDetected: Partial<Record<keyof NewPurchaseForm, boolean>>;
  setStep: (step: NewPurchaseStep) => void;
  setField: <K extends keyof NewPurchaseForm>(key: K, value: NewPurchaseForm[K]) => void;
  setForm: (form: Partial<NewPurchaseForm>) => void;
  setErrors: (errors: NewPurchaseErrors) => void;
  setAiDetected: (aiDetected: Partial<Record<keyof NewPurchaseForm, boolean>>) => void;
  reset: (form?: Partial<NewPurchaseForm>) => void;
}

export const useNewPurchaseStore = create<NewPurchaseState>((set) => ({
  step: 'fuente',
  form: emptyForm(),
  errors: {},
  aiDetected: {},
  setStep: (step) => set({ step }),
  setField: (key, value) =>
    set((state) => ({
      form: { ...state.form, [key]: value },
      errors: { ...state.errors, [key]: undefined },
      aiDetected: { ...state.aiDetected, [key]: false },
    })),
  setForm: (form) => set((state) => ({ form: { ...state.form, ...form } })),
  setErrors: (errors) => set({ errors }),
  setAiDetected: (aiDetected) => set({ aiDetected }),
  reset: (form) => set({ step: 'fuente', form: { ...emptyForm(), ...form }, errors: {}, aiDetected: {} }),
}));
