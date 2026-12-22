import { create } from 'zustand';

export type ToastVariant = 'success' | 'error' | 'info';

export interface ToastMessage {
  id: number;
  message: string;
  variant: ToastVariant;
}

interface ToastState {
  current: ToastMessage | null;
  show: (message: string, variant?: ToastVariant) => void;
  hide: (id?: number) => void;
}

let toastCounter = 0;

export const useToastStore = create<ToastState>((set) => ({
  current: null,
  show: (message, variant = 'info') => {
    toastCounter += 1;
    set({ current: { id: toastCounter, message, variant } });
  },
  hide: (id) => set((state) => (id === undefined || state.current?.id === id ? { current: null } : state)),
}));

export const showToast = (message: string, variant: ToastVariant = 'info') =>
  useToastStore.getState().show(message, variant);
