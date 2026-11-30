import { create } from 'zustand';

const THEME_KEY = 'askdev_theme';

function applyThemeToDom(theme) {
  const isDark = theme === 'dark';
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
  }
}

function getInitialTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') {
      return saved;
    }
  } catch (e) {
    /* ignore */
  }
  return 'light';
}

const initialTheme = getInitialTheme();
applyThemeToDom(initialTheme);

export const useLayoutStore = create((set) => ({
  leftSidebarOpen: localStorage.getItem('devquery_left_sidebar') !== 'false',
  rightSidebarOpen: localStorage.getItem('devquery_right_sidebar') !== 'false',
  theme: initialTheme,

  setTheme: (nextTheme) => {
    const normalized = nextTheme === 'dark' ? 'dark' : 'light';
    try {
      localStorage.setItem(THEME_KEY, normalized);
    } catch (e) {
      /* ignore */
    }
    applyThemeToDom(normalized);
    set({ theme: normalized });
  },

  toggleTheme: () =>
    set((state) => {
      const next = state.theme === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch (e) {
        /* ignore */
      }
      applyThemeToDom(next);
      return { theme: next };
    }),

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
