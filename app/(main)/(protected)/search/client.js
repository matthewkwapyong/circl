"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Search, Loader2, X, Users, MessageSquare, Heart, ArrowRight, Compass, Sparkles } from "lucide-react";
import { searchCommunitiesAndPosts } from "@/lib/api";
import { PostCard } from "../c/components/PostCard";

export default function SearchClient() {
	const router = useRouter();
	const searchParams = useSearchParams();
	const initialQuery = searchParams.get("q") || "";
	const initialTab = searchParams.get("tab") || "all";

	const [query, setQuery] = useState(initialQuery);
	const [activeTab, setActiveTab] = useState(initialTab);
	const [results, setResults] = useState({ communities: [], posts: [] });
	const [isLoading, setIsLoading] = useState(false);

	// Sync local query with URL search param when URL changes externally
	useEffect(() => {
		setQuery(searchParams.get("q") || "");
		setActiveTab(searchParams.get("tab") || "all");
	}, [searchParams]);

	// Fetch search results whenever query changes (with 300ms debounce)
	useEffect(() => {
		if (!query.trim()) {
			setResults({ communities: [], posts: [] });
			return;
		}

		setIsLoading(true);
		const timer = setTimeout(async () => {
			try {
				const data = await searchCommunitiesAndPosts(query);
				setResults(data);
			} catch (err) {
				console.error("Search error:", err);
			} finally {
				setIsLoading(false);
			}
		}, 300);

		return () => clearTimeout(timer);
	}, [query]);

	const updateUrl = (newQuery, newTab) => {
		const params = new URLSearchParams();
		if (newQuery.trim()) params.set("q", newQuery.trim());
		if (newTab && newTab !== "all") params.set("tab", newTab);
		const queryString = params.toString();
		router.replace(`/search${queryString ? `?${queryString}` : ""}`, { scroll: false });
	};

	const handleQueryChange = (e) => {
		const val = e.target.value;
		setQuery(val);
		updateUrl(val, activeTab);
	};

	const handleTabChange = (tab) => {
		setActiveTab(tab);
		updateUrl(query, tab);
	};

	const clearQuery = () => {
		setQuery("");
		setResults({ communities: [], posts: [] });
		router.replace("/search", { scroll: false });
	};

	const totalCommunities = results.communities.length;
	const totalPosts = results.posts.length;
	const totalResults = totalCommunities + totalPosts;

	return (
		<div className="w-full min-h-screen text-foreground pb-20 font-sans">
			<div className="max-w-4xl mx-auto px-4 sm:px-8 py-10 space-y-8">
				
				{/* Search Page Header */}
				<div className="space-y-4">
					<h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">Search</h1>
					<div className="relative w-full">
						<Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-white/50" />
						<input
							type="text"
							value={query}
							onChange={handleQueryChange}
							placeholder="Search communities, posts, topics..."
							autoFocus
							className="h-12 w-full rounded-2xl border border-white/10 bg-[#141416] pl-12 pr-10 text-base text-white placeholder:text-white/40 focus:border-white/20 focus:outline-none focus:ring-1 focus:ring-white/20 transition-all shadow-xl"
						/>
						{query && (
							<button
								onClick={clearQuery}
								className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-white/40 hover:text-white rounded-full transition-colors"
							>
								<X size={18} />
							</button>
						)}
					</div>
				</div>

				{/* Filter Tabs */}
				{query.trim() && (
					<div className="flex items-center gap-2 border-b border-white/10 pb-4">
						<button
							onClick={() => handleTabChange("all")}
							className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${
								activeTab === "all"
									? "bg-white text-black shadow-sm"
									: "text-white/60 hover:text-white hover:bg-white/5"
							}`}
						>
							All ({totalResults})
						</button>
						<button
							onClick={() => handleTabChange("communities")}
							className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${
								activeTab === "communities"
									? "bg-white text-black shadow-sm"
									: "text-white/60 hover:text-white hover:bg-white/5"
							}`}
						>
							Communities ({totalCommunities})
						</button>
						<button
							onClick={() => handleTabChange("posts")}
							className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${
								activeTab === "posts"
									? "bg-white text-black shadow-sm"
									: "text-white/60 hover:text-white hover:bg-white/5"
							}`}
						>
							Posts ({totalPosts})
						</button>
					</div>
				)}

				{/* Loading Indicator */}
				{isLoading ? (
					<div className="flex flex-col items-center justify-center py-20 text-white/40 gap-3">
						<Loader2 size={32} className="animate-spin text-white/60" />
						<span className="text-sm font-medium">Searching for "{query}"...</span>
					</div>
				) : !query.trim() ? (
					/* Initial Empty State */
					<div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
						<div className="w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white/40 mb-2">
							<Compass size={32} />
						</div>
						<h3 className="text-xl font-semibold text-white">Explore Circl</h3>
						<p className="text-sm text-white/50 max-w-md">
							Type any topic, community name, or discussion keyword above to discover conversations.
						</p>
					</div>
				) : totalResults === 0 ? (
					/* No Results Found State */
					<div className="flex flex-col items-center justify-center py-20 text-center space-y-3">
						<div className="w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white/30 mb-2">
							<Search size={28} />
						</div>
						<h3 className="text-lg font-semibold text-white">No results found for "{query}"</h3>
						<p className="text-xs text-white/40 max-w-sm">
							Check for spelling errors or try searching for broader keywords.
						</p>
					</div>
				) : (
					/* Results Content */
					<div className="space-y-10">

						{/* Communities Results */}
						{(activeTab === "all" || activeTab === "communities") && results.communities.length > 0 && (
							<div className="space-y-4">
								<div className="flex items-center justify-between">
									<h2 className="text-xs font-bold uppercase tracking-wider text-[#8a8174]">
										Communities ({results.communities.length})
									</h2>
									{activeTab === "all" && results.communities.length > 3 && (
										<button
											onClick={() => handleTabChange("communities")}
											className="text-xs font-medium text-white/60 hover:text-white transition-colors flex items-center gap-1"
										>
											<span>View all</span>
											<ArrowRight size={12} />
										</button>
									)}
								</div>

								<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
									{(activeTab === "all" ? results.communities.slice(0, 4) : results.communities).map((comm) => (
										<Link
											key={comm.id}
											href={`/c/${comm.slug}`}
											className="group bg-[#141416] hover:bg-[#1A1A1D] border border-white/10 hover:border-white/20 rounded-2xl p-5 transition-all flex flex-col justify-between gap-4"
										>
											<div className="flex items-start gap-4">
												{comm.avatar_url ? (
													<img
														src={comm.avatar_url}
														alt=""
														className="w-12 h-12 rounded-full object-cover border border-white/10 shrink-0"
													/>
												) : (
													<div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center font-bold text-white text-sm shrink-0 border border-white/10">
														{comm.name.substring(0, 2).toUpperCase()}
													</div>
												)}
												<div className="flex flex-col min-w-0 flex-1">
													<div className="font-bold text-white text-base group-hover:text-[#F9F3E9] transition-colors truncate">
														{comm.name}
													</div>
													<div className="text-xs text-white/40 font-mono mt-0.5 truncate">
														c/{comm.slug}
													</div>
													{comm.description && (
														<p className="text-xs text-white/70 line-clamp-2 mt-2 leading-relaxed">
															{comm.description}
														</p>
													)}
												</div>
											</div>

											<div className="flex items-center justify-between pt-2 border-t border-white/5 text-xs text-white/40">
												<span className="flex items-center gap-1.5 font-medium">
													<Users size={14} className="opacity-70" />
													{(comm.member_count || 0).toLocaleString()} members
												</span>
												<span className="text-white/60 font-semibold group-hover:translate-x-0.5 transition-transform flex items-center gap-1">
													View <ArrowRight size={12} />
												</span>
											</div>
										</Link>
									))}
								</div>
							</div>
						)}

						{/* Posts Results */}
						{(activeTab === "all" || activeTab === "posts") && results.posts.length > 0 && (
							<div className="space-y-4">
								<h2 className="text-xs font-bold uppercase tracking-wider text-[#8a8174]">
									Posts ({results.posts.length})
								</h2>

								<div className="flex flex-col gap-4 max-w-[600px]">
									{results.posts.map((post) => (
										<PostCard key={post.id} post={post} in_community={false} />
									))}
								</div>
							</div>
						)}

					</div>
				)}

			</div>
		</div>
	);
}
