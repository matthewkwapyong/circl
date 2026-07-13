import { create } from "zustand";
import { apiFetchCommunity, fetchFeedPosts } from "@/lib/api";

export const useCommunityStore = create((set, get) => ({
    // State
    community: null,
    posts: [],
    members: [],
    nextCursor: null,
    membersNextCursor: null,
    isLoading: false,
    isFetchingPosts: false,
    isFetchingMembers: false,
    isFetchingMoreMembers: false,
    
    // Synchronous Context Dispatches
    hydrateCommunity: (communityData) => set({ community: communityData }),
    
    setPosts: (postsData) => set({ posts: postsData }),
    setMembers: (membersData) => set({ members: membersData }),
    
    addPost: (post) => set((state) => ({ 
        posts: [post, ...state.posts] 
    })),
    
    removePost: (postId) => set((state) => ({
        posts: state.posts.filter((p) => p.id !== postId)
		})),
    updatePost: (postId, updatedData) => set((state) => ({
        posts: state.posts.map((p) => p.id === postId ? { ...p, ...updatedData } : p)
    })),
    likePost: (postId) => set((state) => ({
        posts: state.posts.map((p) => p.id === postId ? { ...p, is_liked: true } : p)
    })),
    unlikePost: (postId) => set((state) => ({
        posts: state.posts.map((p) => p.id === postId ? { ...p, is_liked: false } : p)
    })),

    removeMember: (memberUserId) => set((state) => ({
        members: state.members.filter((m) => m.user_id !== memberUserId)
    })),
    updateMemberRole: (memberUserId, newRole) => set((state) => ({
        members: state.members.map((m) => m.user_id === memberUserId ? { ...m, role: newRole } : m)
    })),
    
    // Asynchronous Restful Sequences
    fetchInitialPosts: async (communityId) => {
        set({ isFetchingPosts: true });
        try {
            // Note: Adhering to the specific GET architecture for posts extraction
            const res = await apiFetchCommunity(`/community/posts/${communityId}?limit=20`);
            if (res.ok) {
                const data = await res.json();
                set({ 
                    posts: data.data || [], 
                    nextCursor: data.next_cursor || null 
                });
            }
        } catch (err) {
            console.error("Failed to fetch initial posts:", err);
        } finally {
            set({ isFetchingPosts: false });
        }
    },
    
    fetchMorePosts: async (communityId) => {
        const { nextCursor, isFetchingPosts, posts } = get();
        if (!nextCursor || isFetchingPosts) return;
        
        set({ isFetchingPosts: true });
        try {
            const res = await apiFetchCommunity(`/community/posts/${communityId}?limit=20&cursor=${nextCursor}`);
            if (res.ok) {
                const data = await res.json();
                set({ 
                    posts: [...posts, ...(data.data || [])], 
                    nextCursor: data.next_cursor || null 
                });
            }
        } catch (err) {
            console.error("Failed to load more posts:", err);
        } finally {
            set({ isFetchingPosts: false });
        }
    },

    fetchSinglePost: async (communityId, postId) => {
        try {
            const res = await apiFetchCommunity(`/community/posts/${communityId}/${postId}`);
            if (res.ok) {
                const data = await res.json();
                // Merge into existing posts or initialize
                set((state) => {
                    const exists = state.posts.some(p => p.id === postId);
                    if (exists) {
                        return { posts: state.posts.map(p => p.id === postId ? data : p) };
                    }
                    return { posts: [...state.posts, data] };
                });
                return data;
            }
            return null;
        } catch (err) {
            console.error("Failed to fetch single post:", err);
            return null;
        }
    },

    fetchMembers: async (communityId) => {
        set({ isFetchingMembers: true });
        try {
            const res = await apiFetchCommunity(`/community/${communityId}/members?limit=20`);
            if (res.ok) {
                const data = await res.json();
                set({ 
                    members: data.data || [], 
                    membersNextCursor: data.next_cursor || null 
                });
            }
        } catch (err) {
            console.error("Failed to fetch initial members:", err);
        } finally {
            set({ isFetchingMembers: false });
        }
    },

    fetchMoreMembers: async (communityId) => {
        const { membersNextCursor, isFetchingMoreMembers, members } = get();
        if (!membersNextCursor || isFetchingMoreMembers) return;
        
        set({ isFetchingMoreMembers: true });
        try {
            const res = await apiFetchCommunity(`/community/${communityId}/members?limit=20&cursor=${membersNextCursor}`);
            if (res.ok) {
                const data = await res.json();
                set({ 
                    members: [...members, ...(data.data || [])], 
                    membersNextCursor: data.next_cursor || null 
                });
            }
        } catch (err) {
            console.error("Failed to load more members:", err);
        } finally {
            set({ isFetchingMoreMembers: false });
        }
    },

    fetchInitialFeedPosts: async (sort = "new") => {
        set({ isFetchingPosts: true });
        try {
            const res = await fetchFeedPosts(sort, null, 20);
            if (res.ok) {
                const data = await res.json();
                set({ 
                    posts: data.data || [], 
                    nextCursor: data.next_cursor || null 
                });
            }
        } catch (err) {
            console.error("Failed to fetch initial feed posts:", err);
        } finally {
            set({ isFetchingPosts: false });
        }
    },
    
    fetchMoreFeedPosts: async (sort = "new") => {
        const { nextCursor, isFetchingPosts, posts } = get();
        if (!nextCursor || isFetchingPosts) return;
        
        set({ isFetchingPosts: true });
        try {
            const res = await fetchFeedPosts(sort, nextCursor, 20);
            if (res.ok) {
                const data = await res.json();
                set({ 
                    posts: [...posts, ...(data.data || [])], 
                    nextCursor: data.next_cursor || null 
                });
            }
        } catch (err) {
            console.error("Failed to load more feed posts:", err);
        } finally {
            set({ isFetchingPosts: false });
        }
    }
}));
