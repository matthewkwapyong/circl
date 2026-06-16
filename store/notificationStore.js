import { create } from "zustand";
import { fetchUnreadCount, fetchNotifications } from "@/lib/api";

export const useNotificationStore = create((set, get) => ({
    unreadCount: 0,
    notifications: [],
    hydrated: false,
    isLoading: false,
    latestNotification: null,

    fetchRecentNotifications: async () => {
        try {
            const res = await fetchNotifications(null, 5);
            if (res.ok) {
                const data = await res.json();
                set({ notifications: data.data || data || [] });
            }
        } catch (err) {
            console.error("Failed to fetch recent notifications:", err);
        }
    },

    fetchUnreadCount: async () => {
        if (get().isLoading) return;
        
        set({ isLoading: true });
        try {
            const res = await fetchUnreadCount();
            if (res.ok) {
                const data = await res.json();
                set({ 
                    unreadCount: data.count || 0, 
                    hydrated: true 
                });
            }
        } catch (err) {
            console.error("Failed to fetch unread notification count:", err);
        } finally {
            set({ isLoading: false });
        }
    },

    addNotification: (notification) => set((state) => ({
        unreadCount: state.unreadCount + 1,
        latestNotification: notification
    })),

    decrementUnreadCount: () => set((state) => ({ 
        unreadCount: Math.max(0, state.unreadCount - 1) 
    })),

    clearUnreadCount: () => set({ unreadCount: 0 })
}));
