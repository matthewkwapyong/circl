"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    Flame,
    Tag,
    Compass
} from "lucide-react";
import { fetchExploreFeed, apiFetchCommunity } from "@/lib/api";
import { useUserCommunitiesStore } from "@/store/userCommunitiesStore";
import { toast } from "sonner";

const CATEGORIES = [
    "All",
    "Financing",
    "Lifestyle",
    "Community",
    "Wellness",
    "Travel",
    "Creativity",
    "Growth",
    "Technology",
    "Education",
    "Gaming",
    "Sports",
    "Entertainment",
    "Food",
    "Business"
];

const INITIAL_VISIBLE_COUNT = 6;

export default function ExplorePage() {
    const router = useRouter();
    const { fetchJoinedCommunities } = useUserCommunitiesStore();

    const [selectedCategory, setSelectedCategory] = useState("All");
    const [isLoading, setIsLoading] = useState(true);

    const [trending, setTrending] = useState([]);
    const [tagSections, setTagSections] = useState([]);

    // Visible item count limits for "Show More"
    const [visibleTrendingCount, setVisibleTrendingCount] = useState(INITIAL_VISIBLE_COUNT);
    const [visibleTagCounts, setVisibleTagCounts] = useState({});

    const loadExploreData = async (categoryTag = null) => {
        setIsLoading(true);
        try {
            const tagParam = categoryTag === "All" ? null : categoryTag;
            const res = await fetchExploreFeed(tagParam);
            if (res.ok) {
                const data = await res.json();
                setTrending(data.trending || []);
                setTagSections(data.tag_sections || []);
            } else {
                toast.error("Failed to load explore data");
            }
        } catch (err) {
            console.error("Explore fetch error:", err);
            toast.error("Network error while loading explore feed");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadExploreData(selectedCategory);
    }, [selectedCategory]);

    const handleJoinCommunity = async (e, communityId, isPaid, slug) => {
        e.preventDefault();
        e.stopPropagation();

        if (isPaid) {
            router.push(`/c/${slug}`);
            return;
        }

        try {
            const res = await apiFetchCommunity(`/community/${communityId}/join`, {
                method: "POST"
            });
            if (res.ok) {
                toast.success("Joined community!");
                fetchJoinedCommunities();
                loadExploreData(selectedCategory);
            } else {
                toast.error("Failed to join community");
            }
        } catch (err) {
            toast.error("Network error");
        }
    };

    const toggleTagShowMore = (tagName, totalCount) => {
        setVisibleTagCounts(prev => {
            const current = prev[tagName] || INITIAL_VISIBLE_COUNT;
            const next = current < totalCount ? current + 6 : INITIAL_VISIBLE_COUNT;
            return { ...prev, [tagName]: next };
        });
    };

    const formatMemberCount = (count) => {
        if (!count) return "0 members";
        if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M members`;
        if (count >= 1_000) return `${(count / 1_000).toFixed(1)}K members`;
        return `${count} members`;
    };

    const displayedTrending = trending.slice(0, visibleTrendingCount);

    return (
        <div className="max-w-6xl mx-auto px-4 py-8 w-full min-h-screen text-[#F2F1ED]">
            
            {/* Header Section */}
            <div className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4 w-full">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-[#F2F1ED] flex items-center gap-2">
                        <Compass className="h-7 w-7 text-[#F9F3E9]" strokeWidth={1.5} />
                        Explore Circl
                    </h1>
                    <p className="text-sm text-[#8B8B8F] mt-1">
                        Discover vibrant public communities by topic, activity, and interests.
                    </p>
                </div>
            </div>

            {/* Category / Tag Pill Filter */}
            <div className="mb-10 w-full">
                <div className="flex items-center gap-2 mb-3 text-[#8B8B8F]">
                    <Tag size={14} className="text-[#F9F3E9]" strokeWidth={1.5} />
                    <h2 className="text-[11px] font-bold tracking-wider uppercase opacity-90">
                        Browse by Category
                    </h2>
                </div>
                <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none w-full">
                    {CATEGORIES.map((category) => {
                        const active = selectedCategory === category;
                        return (
                            <button
                                key={category}
                                onClick={() => {
                                    setSelectedCategory(category);
                                    setVisibleTrendingCount(INITIAL_VISIBLE_COUNT);
                                    setVisibleTagCounts({});
                                }}
                                className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border select-none ${
                                    active
                                        ? "bg-[#F9F3E9] text-[#18181B] border-[#F9F3E9] shadow-[0_0_12px_rgba(249,243,233,0.15)]"
                                        : "bg-white/5 text-[#8B8B8F] hover:text-[#F2F1ED] hover:bg-white/10 border-[rgba(255,255,255,0.06)]"
                                }`}
                            >
                                {category !== "All" && "#"}{category}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Main Content Layout */}
            {isLoading ? (
                /* Loading State Skeletons */
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 w-full">
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                        <div key={i} className="h-32 bg-[#141416] rounded-2xl p-4 border border-white/5 animate-pulse" />
                    ))}
                </div>
            ) : (
                <div className="space-y-12 w-full">
                    
                    {/* 1. Trending Communities Section */}
                    <section className="w-full">
                        <div className="flex items-center justify-between mb-5">
                            <div className="flex items-center gap-2">
                                <Flame size={18} className="text-[#F9F3E9]" strokeWidth={1.5} />
                                <h2 className="text-xl font-bold tracking-tight text-[#F2F1ED]">
                                    Trending Communities
                                </h2>
                                <span className="text-xs text-[#8B8B8F] font-normal ml-2 hidden sm:inline">
                                    (Updated every 10m based on 7-day activity)
                                </span>
                            </div>
                        </div>

                        {trending.length > 0 ? (
                            <div>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 w-full">
                                    {displayedTrending.map((community) => (
                                        <Link
                                            key={community.id}
                                            href={`/c/${community.slug}`}
                                            className="group bg-[#141416] hover:bg-[#1A1A1D] border border-white/5 hover:border-white/10 rounded-2xl p-4 transition-all flex flex-col justify-between min-h-[120px]"
                                        >
                                            {/* Top Row: Avatar + Info + Join Button */}
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="flex items-center gap-3 min-w-0">
                                                    {community.avatar_url ? (
                                                        <img
                                                            src={community.avatar_url}
                                                            alt={community.name}
                                                            className="w-10 h-10 rounded-full object-cover shrink-0 border border-white/10"
                                                        />
                                                    ) : (
                                                        <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center font-bold text-[#F2F1ED] text-xs shrink-0 select-none border border-white/10">
                                                            {community.name.substring(0, 2).toUpperCase()}
                                                        </div>
                                                    )}
                                                    <div className="min-w-0">
                                                        <div className="font-bold text-[#F2F1ED] text-sm group-hover:text-[#F9F3E9] transition-colors truncate">
                                                            {community.name}
                                                        </div>
                                                        <div className="text-[12px] text-[#8B8B8F] truncate mt-0.5">
                                                            {formatMemberCount(community.member_count)}
                                                        </div>
                                                    </div>
                                                </div>

                                                <button
                                                    onClick={(e) => handleJoinCommunity(e, community.id, community.is_paid, community.slug)}
                                                    className="px-4 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-full text-xs font-semibold transition-all shrink-0 cursor-pointer select-none"
                                                >
                                                    Join
                                                </button>
                                            </div>

                                            {/* Description */}
                                            <p className="text-xs text-[#8B8B8F] line-clamp-2 leading-snug mt-3">
                                                {community.description || "A public community for discussion and sharing."}
                                            </p>
                                        </Link>
                                    ))}
                                </div>

                                {/* Show More / Show Less Button */}
                                {trending.length > INITIAL_VISIBLE_COUNT && (
                                    <div className="flex justify-center mt-6">
                                        {visibleTrendingCount < trending.length ? (
                                            <button
                                                onClick={() => setVisibleTrendingCount(prev => prev + 6)}
                                                className="px-8 py-3.5 bg-white/10 hover:bg-white/20 text-white rounded-full text-xs font-semibold transition-all cursor-pointer select-none"
                                            >
                                                Show more
                                            </button>
                                        ) : (
                                            <button
                                                onClick={() => setVisibleTrendingCount(INITIAL_VISIBLE_COUNT)}
                                                className="px-8 py-3.5 bg-white/10 hover:bg-white/20 text-white rounded-full text-xs font-semibold transition-all cursor-pointer select-none"
                                            >
                                                Show less
                                            </button>
                                        )}
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="p-8 rounded-2xl text-center text-[#8B8B8F] bg-[#141416] border border-white/5">
                                No trending communities found.
                            </div>
                        )}
                    </section>

                    {/* 2. Tag Sections */}
                    {tagSections.length > 0 ? (
                        tagSections.map((sec) => {
                            const tagName = sec.tag;
                            const communities = sec.communities;
                            const visibleCount = visibleTagCounts[tagName] || INITIAL_VISIBLE_COUNT;
                            const displayedCommunities = communities.slice(0, visibleCount);

                            return (
                                <section key={tagName} className="w-full">
                                    <div className="flex items-center justify-between mb-5">
                                        <div className="flex items-center gap-2">
                                            <h2 className="text-xl font-bold tracking-tight text-[#F2F1ED]">
                                                {tagName}
                                            </h2>
                                        </div>
                                    </div>

                                    <div>
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 w-full">
                                            {displayedCommunities.map((community) => (
                                                <Link
                                                    key={community.id}
                                                    href={`/c/${community.slug}`}
                                                    className="group bg-[#141416] hover:bg-[#1A1A1D] border border-white/5 hover:border-white/10 rounded-2xl p-4 transition-all flex flex-col justify-between min-h-[120px]"
                                                >
                                                    {/* Top Row: Avatar + Info + Join Button */}
                                                    <div className="flex items-start justify-between gap-3">
                                                        <div className="flex items-center gap-3 min-w-0">
                                                            {community.avatar_url ? (
                                                                <img
                                                                    src={community.avatar_url}
                                                                    alt={community.name}
                                                                    className="w-10 h-10 rounded-full object-cover shrink-0 border border-white/10"
                                                                />
                                                            ) : (
                                                                <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center font-bold text-[#F2F1ED] text-xs shrink-0 select-none border border-white/10">
                                                                    {community.name.substring(0, 2).toUpperCase()}
                                                                </div>
                                                            )}
                                                            <div className="min-w-0">
                                                                <div className="font-bold text-[#F2F1ED] text-sm group-hover:text-[#F9F3E9] transition-colors truncate">
                                                                    {community.name}
                                                                </div>
                                                                <div className="text-[12px] text-[#8B8B8F] truncate mt-0.5">
                                                                    {formatMemberCount(community.member_count)}
                                                                </div>
                                                            </div>
                                                        </div>

                                                        <button
                                                            onClick={(e) => handleJoinCommunity(e, community.id, community.is_paid, community.slug)}
                                                            className="px-4 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-full text-xs font-semibold transition-all shrink-0 cursor-pointer select-none"
                                                        >
                                                            Join
                                                        </button>
                                                    </div>

                                                    {/* Description */}
                                                    <p className="text-xs text-[#8B8B8F] line-clamp-2 leading-snug mt-3">
                                                        {community.description || `Public community tagged with #${tagName}.`}
                                                    </p>
                                                </Link>
                                            ))}
                                        </div>

                                        {/* Show More / Show Less Button */}
                                        {communities.length > INITIAL_VISIBLE_COUNT && (
                                            <div className="flex justify-center mt-6">
                                                {visibleCount < communities.length ? (
                                                    <button
                                                        onClick={() => toggleTagShowMore(tagName, communities.length)}
                                                        className="px-8 py-3.5 bg-white/10 hover:bg-white/20 text-white rounded-full text-xs font-semibold transition-all cursor-pointer select-none"
                                                    >
                                                        Show more
                                                    </button>
                                                ) : (
                                                    <button
                                                        onClick={() => toggleTagShowMore(tagName, communities.length)}
                                                        className="px-8 py-3.5 bg-white/10 hover:bg-white/20 text-white rounded-full text-xs font-semibold transition-all cursor-pointer select-none"
                                                    >
                                                        Show less
                                                    </button>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </section>
                            );
                        })
                    ) : (
                        <div className="w-full p-8 rounded-2xl text-center text-[#8B8B8F] bg-[#141416] border border-white/5">
                            No communities found for the selected category.
                        </div>
                    )}

                </div>
            )}
        </div>
    );
}
