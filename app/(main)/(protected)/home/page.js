"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { MessageSquare, Loader2, Sparkles, TrendingUp } from "lucide-react";
import { PostCard } from "../c/components/PostCard";
import { useCommunityStore } from "@/store/communityStore";
import { useUserCommunitiesStore } from "@/store/userCommunitiesStore";
import { useSessionStore } from "@/app/store/session";
import { fetchSuggestedCommunities, fetchActiveCommunities, apiFetchCommunity } from "@/lib/api";
import { toast } from "sonner";

export default function Home() {
    const router = useRouter();
    const user = useSessionStore((state) => state.user);
    const joinedCommunities = useUserCommunitiesStore((state) => state.joinedCommunities);
    const fetchJoinedCommunities = useUserCommunitiesStore((state) => state.fetchJoinedCommunities);

    const posts = useCommunityStore((state) => state.posts);
    const nextCursor = useCommunityStore((state) => state.nextCursor);
    const isFetchingPosts = useCommunityStore((state) => state.isFetchingPosts);
    const fetchInitialFeedPosts = useCommunityStore((state) => state.fetchInitialFeedPosts);
    const fetchMoreFeedPosts = useCommunityStore((state) => state.fetchMoreFeedPosts);

    const [sort, setSort] = useState("new");
    const [suggestedCommunities, setSuggestedCommunities] = useState([]);
    const [activeCommunities, setActiveCommunities] = useState([]);
    const [isLoadingSuggested, setIsLoadingSuggested] = useState(true);
    const [isLoadingActive, setIsLoadingActive] = useState(true);
    const [isFetchingMore, setIsFetchingMore] = useState(false);

    const loadSuggested = async () => {
        setIsLoadingSuggested(true);
        try {
            const res = await fetchSuggestedCommunities();
            if (res.ok) {
                const data = await res.json();
                setSuggestedCommunities(data || []);
            }
        } catch (err) {
            console.error("Failed to load suggested communities:", err);
        } finally {
            setIsLoadingSuggested(false);
        }
    };

    const loadActive = async () => {
        setIsLoadingActive(true);
        try {
            const res = await fetchActiveCommunities();
            if (res.ok) {
                const data = await res.json();
                setActiveCommunities(data || []);
            }
        } catch (err) {
            console.error("Failed to load active communities:", err);
        } finally {
            setIsLoadingActive(false);
        }
    };

    useEffect(() => {
        fetchJoinedCommunities();
        loadSuggested();
        loadActive();
    }, []);

    useEffect(() => {
        fetchInitialFeedPosts(sort);
    }, [sort]);

    const handleSortChange = (newSort) => {
        if (newSort === sort) return;
        setSort(newSort);
    };

    const handleLoadMore = async () => {
        if (!nextCursor || isFetchingMore) return;
        setIsFetchingMore(true);
        await fetchMoreFeedPosts(sort);
        setIsFetchingMore(false);
    };

    const handleJoinCommunity = async (id, isPaid, slug) => {
        if (isPaid) {
            router.push(`/c/${slug}`);
            return;
        }
        try {
            const res = await apiFetchCommunity(`/community/${id}/join`, {
                method: "POST"
            });
            if (res.ok) {
                toast.success("Joined community!");
                loadSuggested();
                fetchJoinedCommunities();
                fetchInitialFeedPosts(sort);
            } else {
                toast.error("Failed to join community");
            }
        } catch (err) {
            toast.error("Network error");
        }
    };

    return (
        <div className="max-w-6xl mx-auto px-4 py-8 w-full min-h-screen text-[#F2F1ED]" >
            {/* Header Section */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold tracking-tight text-[#F2F1ED] mb-2">
                    Welcome back, {user?.firstname || "Friend"}
                </h1>
                <p className="text-sm text-[#8B8B8F]">
                    Here's what is happening in the communities you belong to.
                </p>
            </div>

            {/* Layout Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-10 items-start w-full">
                
                {/* Left Column (Feed Content) */}
                <div className="flex flex-col min-w-0 w-full">
                    
                    {/* Sort Filter Tabs */}
                    <div className="flex items-center gap-6 border-b border-white/10 pb-2 mb-6">
                        <button
                            onClick={() => handleSortChange("new")}
                            className={`font-semibold text-sm transition relative pb-2 select-none cursor-pointer ${
                                sort === "new" ? "text-[#F2F1ED]" : "text-[#8B8B8F] hover:text-[#F2F1ED]"
                            }`}
                        >
                            New
                            {sort === "new" && (
                                <span className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-[#F2F1ED]" />
                            )}
                        </button>
                        <button
                            onClick={() => handleSortChange("top")}
                            className={`font-semibold text-sm transition relative pb-2 select-none cursor-pointer ${
                                sort === "top" ? "text-[#F2F1ED]" : "text-[#8B8B8F] hover:text-[#F2F1ED]"
                            }`}
                        >
                            Top
                            {sort === "top" && (
                                <span className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-[#F2F1ED]" />
                            )}
                        </button>
                    </div>

                    {/* Feed Body */}
                    {isFetchingPosts && posts.length === 0 ? (
                        /* Skeletons */
                        <div className="flex flex-col gap-4">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="bg-[#18181B] rounded-2xl p-5 border border-[rgba(255,255,255,0.06)] shadow-[0_1px_3px_rgba(0,0,0,0.4)] animate-pulse">
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className="w-10 h-10 rounded-full bg-white/5"></div>
                                        <div className="flex flex-col gap-2 flex-1">
                                            <div className="h-3.5 bg-white/5 rounded-md w-32"></div>
                                            <div className="h-2.5 bg-white/5 rounded-md w-20"></div>
                                        </div>
                                    </div>
                                    <div className="space-y-2 mb-4">
                                        <div className="h-3.5 bg-white/5 rounded-md w-full"></div>
                                        <div className="h-3.5 bg-white/5 rounded-md w-5/6"></div>
                                    </div>
                                    <div className="h-40 bg-white/5 rounded-xl w-full mb-4"></div>
                                </div>
                            ))}
                        </div>
                    ) : posts.length > 0 ? (
                        <div className="flex flex-col gap-4 max-w-[600px]">
                            {posts.map((post) => (
                                <PostCard key={post.id} post={post} in_community={false} />
                            ))}

                            {/* Load More Button */}
                            {nextCursor && (
                                <button
                                    onClick={handleLoadMore}
                                    disabled={isFetchingMore}
                                    className="w-full mt-6 py-3.5 border border-[rgba(255,255,255,0.06)] bg-transparent hover:bg-white/[0.02] text-[#8B8B8F] hover:text-[#F9F3E9] rounded-xl font-bold transition-all flex items-center justify-center gap-2 shadow-[0_1px_3px_rgba(0,0,0,0.4)] disabled:opacity-50 select-none cursor-pointer"
                                >
                                    {isFetchingMore ? (
                                        <>
                                            <Loader2 size={16} className="animate-spin" />
                                            Loading more...
                                        </>
                                    ) : (
                                        "Load More"
                                    )}
                                </button>
                            )}
                        </div>
                    ) : (
                        /* Empty State */
                        <div className="p-12 rounded-2xl flex flex-col items-center justify-center text-center text-[#8B8B8F] bg-[#18181B] border border-[rgba(255,255,255,0.06)] shadow-[0_1px_3px_rgba(0,0,0,0.4)]">
                            <MessageSquare className="h-12 w-12 text-[#8B8B8F]/30 mb-4" strokeWidth={1.5} />
                            <h4 className="font-semibold text-[#F2F1ED] text-lg">No feed posts</h4>
                            <p className="text-sm mt-2 max-w-sm">
                                You haven't joined any communities with posts yet. Try joining some communities to populate your feed!
                            </p>
                        </div>
                    )}
                </div>

                {/* Right Column (Sidebar Widgets - Desktop only) */}
                <div className="hidden lg:flex flex-col gap-6 sticky top-18 pt-0">
                    
                    {/* Suggested Communities Card */}
                    <div className="bg-[#18181B] rounded-2xl p-5 flex flex-col gap-4">
                        <div className="flex items-center gap-2 text-[#8B8B8F]">
                            <Sparkles size={14} className="text-[#F9F3E9]" strokeWidth={1.5} />
                            <h3 className="text-[11px] font-bold tracking-wider uppercase opacity-90">Suggested Communities</h3>
                        </div>

                        {isLoadingSuggested ? (
                            <div className="flex flex-col gap-4">
                                {[1, 2, 3].map((i) => (
                                    <div key={i} className="flex items-center gap-3 animate-pulse">
                                        <div className="w-9 h-9 rounded-full bg-white/5" />
                                        <div className="flex flex-col gap-1.5 flex-1">
                                            <div className="h-3 bg-white/5 rounded w-24" />
                                            <div className="h-2 bg-white/5 rounded w-16" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : suggestedCommunities.length > 0 ? (
                            <div className="flex flex-col gap-3.5">
                                {suggestedCommunities.map((community) => (
                                    <div key={community.id} className="flex items-center justify-between gap-3 group">
                                        <a href={`/c/${community.slug}`} className="flex items-center gap-3 flex-1 min-w-0">
                                            {community.avatar_url ? (
                                                <img
                                                    src={community.avatar_url}
                                                    alt={community.name}
                                                    className="w-9 h-9 rounded-full object-cover border border-[rgba(255,255,255,0.08)] shrink-0"
                                                />
                                            ) : (
                                                <div className="w-9 h-9 rounded-full bg-white/5 flex items-center justify-center font-bold text-[#F2F1ED] text-[11px] border border-[rgba(255,255,255,0.08)] shrink-0 select-none">
                                                    {community.name.substring(0, 2).toUpperCase()}
                                                </div>
                                            )}
                                            <div className="flex flex-col min-w-0">
                                                <span className="text-[13px] font-semibold text-[#F2F1ED] truncate group-hover:text-[#F9F3E9] transition-colors">
                                                    {community.name}
                                                </span>
                                                <span className="text-[11px] text-[#8B8B8F]">
                                                    {(community.member_count || 0).toLocaleString()} members
                                                </span>
                                            </div>
                                        </a>
                                        <button
                                            onClick={() => handleJoinCommunity(community.id, community.is_paid, community.slug)}
                                            className="px-3 py-1 bg-white/5 hover:bg-white/10 hover:text-[#F9F3E9] text-white rounded-lg text-xs font-bold transition-all shrink-0 cursor-pointer select-none"
                                        >
                                            Join
                                        </button>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-xs text-[#8B8B8F]">No suggested communities</p>
                        )}
                    </div>

                    {/* Active Communities Card */}
                    <div className="bg-[#18181B] rounded-2xl p-5 flex flex-col gap-4">
                        <div className="flex items-center gap-2 text-[#8B8B8F]">
                            <TrendingUp size={14} className="text-[#F9F3E9]" strokeWidth={1.5} />
                            <h3 className="text-[11px] font-bold tracking-wider uppercase opacity-90">Active Communities</h3>
                        </div>

                        {isLoadingActive ? (
                            <div className="flex flex-col gap-4">
                                {[1, 2, 3].map((i) => (
                                    <div key={i} className="flex items-center gap-3 animate-pulse">
                                        <div className="w-9 h-9 rounded-full bg-white/5" />
                                        <div className="flex flex-col gap-1.5 flex-1">
                                            <div className="h-3 bg-white/5 rounded w-24" />
                                            <div className="h-2 bg-white/5 rounded w-16" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : activeCommunities.length > 0 ? (
                            <div className="flex flex-col gap-3.5">
                                {activeCommunities.map((community) => (
                                    <div key={community.id} className="flex items-center justify-between gap-3 group">
                                        <a href={`/c/${community.slug}`} className="flex items-center gap-3 flex-1 min-w-0">
                                            {community.avatar_url ? (
                                                <img
                                                    src={community.avatar_url}
                                                    alt={community.name}
                                                    className="w-9 h-9 rounded-full object-cover border border-[rgba(255,255,255,0.08)] shrink-0"
                                                />
                                            ) : (
                                                <div className="w-9 h-9 rounded-full bg-white/5 flex items-center justify-center font-bold text-[#F2F1ED] text-[11px] border border-[rgba(255,255,255,0.08)] shrink-0 select-none">
                                                    {community.name.substring(0, 2).toUpperCase()}
                                                </div>
                                            )}
                                            <div className="flex flex-col min-w-0">
                                                <span className="text-[13px] font-semibold text-[#F2F1ED] truncate group-hover:text-[#F9F3E9] transition-colors">
                                                    {community.name}
                                                </span>
                                                <span className="text-[11px] text-[#8B8B8F]">
                                                    {(community.member_count || 0).toLocaleString()} members
                                                </span>
                                            </div>
                                        </a>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-xs text-[#8B8B8F]">No active communities</p>
                        )}
                    </div>

                </div>

            </div>
        </div>
    );
}