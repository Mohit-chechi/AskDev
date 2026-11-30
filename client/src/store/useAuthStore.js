import { create } from 'zustand';
import api from '../api/axios';

const TOKEN_KEY = 'devask_token';

export const useAuthStore = create((set, get) => ({
  user: null,
  token: localStorage.getItem(TOKEN_KEY) || null,
  isLoading: true,
  error: null,
  unreadCount: 0,
  notifications: [],

  setUser: (user) => set({ user }),

  fetchCurrentUser: async () => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      set({ user: null, token: null, isLoading: false, error: null });
      return;
    }

    try {
      set({ isLoading: true, error: null });
      const res = await api.get('/auth/me');
      set({ user: res.data.user, token, isLoading: false });
    } catch (err) {
      console.error('[AuthStore] Session verification failed:', err);
      localStorage.removeItem(TOKEN_KEY);
      set({ user: null, token: null, error: null, isLoading: false, notifications: [], unreadCount: 0 });
    }
  },

  login: async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    const { token, user } = res.data;
    localStorage.setItem(TOKEN_KEY, token);
    set({ user, token, isLoading: false, error: null, notifications: [], unreadCount: 0 });
    get().fetchNotifications();
    return user;
  },

  register: async (name, email, password, bio = '', avatarUrl = '') => {
    const res = await api.post('/auth/register', { name, email, password, bio, avatarUrl });
    const { token, user } = res.data;
    localStorage.setItem(TOKEN_KEY, token);
    set({ user, token, isLoading: false, error: null, notifications: [], unreadCount: 0 });
    get().fetchNotifications();
    return user;
  },

  logout: () => {
    if (localStorage.getItem(TOKEN_KEY)) {
      api.post('/auth/logout').catch(() => {});
    }
    localStorage.removeItem(TOKEN_KEY);
    set({ user: null, token: null, notifications: [], unreadCount: 0, error: null, isLoading: false });
  },

  fetchNotifications: async () => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      set({ notifications: [], unreadCount: 0 });
      return;
    }
    try {
      const res = await api.get('/notifications');
      set({
        notifications: res.data.notifications || [],
        unreadCount: res.data.unreadCount || 0,
      });
    } catch (err) {
      console.error('[AuthStore] Failed to fetch notifications:', err);
    }
  },

  markNotificationRead: async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      set((state) => ({
        unreadCount: Math.max(0, state.unreadCount - 1),
        notifications: state.notifications.map((n) =>
          n._id === id ? { ...n, isRead: true } : n
        ),
      }));
    } catch (err) {
      console.error('[AuthStore] Failed to mark notification read:', err);
    }
  },

  markAllNotificationsRead: async () => {
    try {
      await api.patch('/notifications/read-all');
      set((state) => ({
        unreadCount: 0,
        notifications: state.notifications.map((n) => ({ ...n, isRead: true })),
      }));
    } catch (err) {
      console.error('[AuthStore] Failed to mark all notifications read:', err);
    }
  },

  adjustReputation: (delta) => {
    set((state) => {
      if (!state.user) return state;
      return {
        user: { ...state.user, reputation: (state.user.reputation || 0) + delta },
      };
    });
  },
}));
