import { create } from 'zustand';
import api from '../api/axios';

export const useAuthStore = create((set, get) => ({
  user: null,
  isLoading: true,
  error: null,
  unreadCount: 0,
  notifications: [],

  fetchCurrentUser: async () => {
    try {
      set({ isLoading: true, error: null });
      const res = await api.get('/users/me');
      set({ user: res.data.user, isLoading: false });
    } catch (err) {
      console.error('[AuthStore] Failed to fetch current demo user:', err);
      set({ error: err.message, isLoading: false });
    }
  },

  fetchNotifications: async () => {
    try {
      const res = await api.get('/notifications');
      set({
        notifications: res.data.notifications || [],
        unreadCount: res.data.unreadCount || 0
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
        user: { ...state.user, reputation: (state.user.reputation || 0) + delta }
      };
    });
  }
}));
