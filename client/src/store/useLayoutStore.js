import { create } from 'zustand';

export const useLayoutStore = create((set) => ({
  leftSidebarOpen: localStorage.getItem('devquery_left_sidebar') !== 'false',
  rightSidebarOpen: localStorage.getItem('devquery_right_sidebar') !== 'false',

  toggleLeftSidebar: () =>
    set((state) => {
      const next = !state.leftSidebarOpen;
      try {
        localStorage.setItem('devquery_left_sidebar', String(next));
      } catch (e) {
        /* ignore */
      }
      return { leftSidebarOpen: next };
    }),

  toggleRightSidebar: () =>
    set((state) => {
      const next = !state.rightSidebarOpen;
      try {
        localStorage.setItem('devquery_right_sidebar', String(next));
      } catch (e) {
        /* ignore */
      }
      return { rightSidebarOpen: next };
    }),

  setLeftSidebar: (open) => {
    try {
      localStorage.setItem('devquery_left_sidebar', String(open));
    } catch (e) {
      /* ignore */
    }
    set({ leftSidebarOpen: open });
  },

  setRightSidebar: (open) => {
    try {
      localStorage.setItem('devquery_right_sidebar', String(open));
    } catch (e) {
      /* ignore */
    }
    set({ rightSidebarOpen: open });
  },
}));
