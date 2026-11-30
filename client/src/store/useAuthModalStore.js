import { create } from 'zustand';

export const useAuthModalStore = create((set) => ({
  isOpen: false,
  mode: 'login', // 'login' | 'register'
  reason: '',
  redirectTo: null,

  openAuthModal: ({ mode = 'login', reason = '', redirectTo = null } = {}) =>
    set({
      isOpen: true,
      mode,
      reason,
      redirectTo,
    }),

  closeAuthModal: () =>
    set({
      isOpen: false,
      reason: '',
      redirectTo: null,
    }),

  setMode: (mode) => set({ mode }),
}));
