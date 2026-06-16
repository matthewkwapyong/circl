import { create } from "zustand";
import { apiFetchCommunity } from "@/lib/api";

export const useUserCommunitiesStore = create((set, get) => ({
    joinedCommunities: [],
    isLoading: false,
    hydrated: false,

    fetchJoinedCommunities: async () => {
        // Prevent redundant fetching if already loading or already hydrated
        if (get().isLoading) return;
        
        set({ isLoading: true });
        try {
            const res = await apiFetchCommunity("/community/me");
            if (res.ok) {
                const data = await res.json();
                set({ 
                    joinedCommunities: data || [], 
                    hydrated: true 
                });
            }
        } catch (err) {
            console.error("Failed to fetch joined communities:", err);
        } finally {
            set({ isLoading: false });
        }
    },

    // Optional: action to update a specific community's name/avatar locally
    updateLocalCommunity: (updatedData) => set((state) => ({
        joinedCommunities: state.joinedCommunities.map((c) => 
            c.community_id === updatedData.community_id ? { ...c, ...updatedData } : c
        )
    }))
}));
