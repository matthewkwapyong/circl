"use client";
import React, { useState } from "react";
import { formatDistanceToNow } from "date-fns";
import {
	ThumbsUp,
	ThumbsDown,
	MessageSquare,
	Share,
	Share2,
	MoreHorizontal,
	Link as LinkIcon,
	Image as ImageIcon,
	Heart,
	Repeat
} from "lucide-react";
import { useRouter } from "next/navigation";
import { apiFetch, apiFetchCommunity } from "@/lib/api";
import {
	Dialog,
	DialogContent,
	DialogTitle,
	DialogDescription,
} from "@/components/ui/dialog";
import {
	Carousel,
	CarouselContent,
	CarouselItem,
	CarouselNext,
	CarouselPrevious,
} from "@/components/ui/carousel";
import { useCommunityStore } from "@/store/communityStore";
import { useSessionStore } from "@/app/store/session";
import { useUserCommunitiesStore } from "@/store/userCommunitiesStore";
import { UpdatePostDialog } from "./UpdatePostDialog";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Edit2, Trash2 } from "lucide-react";
import { UserHoverCard } from "./UserHoverCard";
import { checkSuspendedUser } from "@/lib/auth-guard";

export function PostCard({ post, in_community = true }) {
	const router = useRouter();
	const [dialogOpen, setDialogOpen] = useState(false);
	const [selectedIndex, setSelectedIndex] = useState(0);
	const [likes, setLikes] = useState(post.likes || 0);
	const [voting, setVoting] = useState(false);
	const [userLiked, setUserLiked] = useState(post.is_liked || false);
	const [updateOpen, setUpdateOpen] = useState(false);
	const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

	const likePost = useCommunityStore((state) => state.likePost);
	const unlikePost = useCommunityStore((state) => state.unlikePost);
	const removePost = useCommunityStore((state) => state.removePost);

	const user = useSessionStore((state) => state.user);
	const joinedCommunities = useUserCommunitiesStore((state) => state.joinedCommunities);

	const userCommunity = joinedCommunities.find(c => c.community_id === post.community_id);
	const isAdmin = userCommunity?.role === "owner" || userCommunity?.role === "moderator";
	const isAuthor = user?.id === post.author_id;

	const handleDelete = async () => {
		// e.stopPropagation can't be used easily here as it's triggered from AlertDialog
		// but the trigger already stops propagation in our dropdown logic below if needed.

		try {
			const slug = post.slug || post.community_id;
			const res = await apiFetchCommunity(`/community/posts/${slug}/${post.id}`, {
				method: "DELETE"
			});
			if (res.ok) {
				removePost(post.id);
				toast.success("Post Deleted");
			} else {
				toast.error("Failed to delete post");
			}
		} catch (error) {
			toast.error("Network error deleting post");
		}
	};
	const toggle_post_vote = async (e, action) => {
		e.stopPropagation();
		if (checkSuspendedUser(user)) return;
		if (voting) return;

		// Save previous state for rollback
		const prevLikes = likes;

		// Optimistic Update
		let newLikes = likes;

		let action2 = userLiked ? "unlike" : "like";

		if (action2 === "like") {
			newLikes++;
			likePost(post.id);
			setUserLiked(true);
		} else {
			newLikes--;
			unlikePost(post.id);
			setUserLiked(false);
		}

		setLikes(newLikes);
		setVoting(true);

		try {
			const slug = post.slug || post.community_id;
			await apiFetchCommunity(`/community/posts/${slug}/${post.id}/vote/${action2}`, {
				method: "POST",
			});
		} catch {
			// Revert on failure
			setLikes(prevLikes);
		} finally {
			setVoting(false);
		}
	};

	const openCarousel = (e, index) => {
		e.stopPropagation();
		setSelectedIndex(index);
		setDialogOpen(true);
	};

	// Format relative time with suffix native projection ("1 hour ago")
	let relativeTime = "";
	try {
		if (post.created_at) {
			relativeTime = formatDistanceToNow(new Date(post.created_at + "Z"), {
				addSuffix: true,
			});
		}
	} catch (e) { }

	// Mock User Avatar Logic string mapping (since User table object isn't expanded here)
	const authorHandle = post.author_id
		? `user_${post.author_id.substring(0, 8)}`
		: "anonymous";
	const authorInitials = authorHandle.substring(5, 7).toUpperCase();

	// Type resolution native string fallback
	const postType = post.post_type || "text";

	return (
		<div className="flex  overflow-hidden  border-b border-[rgba(255,255,255,0.06)] transition-colors p-3 pr-4">
			{/* Right Column: Content Payload Pipeline */}
			<div
				onClick={() => {
					const commSlug = post.slug || post.community_slug || userCommunity?.community_slug || post.community_id;
					router.push(`/c/${commSlug}/p/${post.id}`);
				}}
				className="flex-1 flex flex-col pt-1 min-w-0 pb-1 cursor-pointer"
			>
				{/* Community Badge if outside community feed */}
				{!in_community && (post.community_name || post.community_slug || userCommunity) && (
					<div className="flex mb-1.5">
						<span 
							onClick={(e) => {
								e.stopPropagation();
								const commSlug = post.community_slug || post.slug || userCommunity?.community_slug || post.community_id;
								router.push(`/c/${commSlug}`);
							}}
							className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white/5 border border-white/10 text-[#F9F3E9] hover:bg-white/10 hover:border-white/20 transition-all select-none cursor-pointer"
						>
							c/{post.community_name || userCommunity?.community_name || post.community_slug || "community"}
						</span>
					</div>
				)}
				{/* Header Sequence Strip */}
				<div className="flex items-center justify-between mb-2">
					<div className="flex items-center gap-2 text-sm">
						<div className="w-6 h-6 rounded-full bg-indigo-500/80 border border-indigo-500/30 flex items-center justify-center text-[10px] font-bold text-white overflow-hidden">
							<img
								src={`https://pub-b4125e9bb502433a832d463d7a6f5ac9.r2.dev/profiles/${post.author_id}`}
								alt=""
								className="w-full h-full object-cover"
								onError={(e) => {
									e.target.style.display = "none";
									e.target.parentElement.innerText = post.author?.username?.substring(0, 2).toUpperCase() || "";
								}}
							/>
						</div>
						<UserHoverCard userId={post?.author_id}>
							<span className="font-semibold text-white/90 truncate max-w-[120px] sm:max-w-xs hover:underline cursor-pointer">
								{post.author?.username}
							</span>
						</UserHoverCard>
						<span className="text-white/40 text-xs">•</span>
						<span className="text-white/40 text-xs">{relativeTime}</span>
						{post.updated_at && post.created_at !== post.updated_at && (
							<span className="text-white/30 text-[10px] italic ml-1">
								(edited)
							</span>
						)}
					</div>

					<div className="flex items-center gap-3">
						{(isAuthor || isAdmin) && (
							<DropdownMenu>
								<DropdownMenuTrigger asChild>
									<button
										id={`post-menu-trigger-${post.id}`}
										className="text-white/40 hover:text-white transition-colors p-1"
										onClick={(e) => e.stopPropagation()}
									>
										<MoreHorizontal size={18} />
									</button>
								</DropdownMenuTrigger>
								<DropdownMenuContent align="end" className="bg-[#181818] border border-white/10 text-white rounded-2xl shadow-2xl shadow-black/80 min-w-[120px] p-1.5">
									{isAuthor && (
										<DropdownMenuItem
											onClick={(e) => { e.stopPropagation(); setUpdateOpen(true); }}
											className="focus:bg-white/10 hover:bg-white/10 cursor-pointer flex items-center gap-4 text-[15px] font-bold px-4 py-3 rounded-xl transition-colors outline-none"
										>
											<Edit2 size={20} className="opacity-80" />
											Edit Posts
										</DropdownMenuItem>
									)}
									<DropdownMenuItem
										onClick={(e) => { e.stopPropagation(); setDeleteDialogOpen(true); }}
										className="text-red-500 focus:text-red-500 focus:bg-red-500/10 hover:bg-red-500/10 cursor-pointer flex items-center gap-4 text-[15px] font-bold px-4 py-3 rounded-xl transition-colors outline-none"
									>
										<Trash2 size={20} className="opacity-80" />
										Delete Post
									</DropdownMenuItem>
								</DropdownMenuContent>
							</DropdownMenu>
						)}
					</div>
				</div>

				{/* Title Segment */}
				{post.title && (
					<h2 className="text-[17px] font-bold text-white/95 mb-2 leading-snug">
						{post.title}
					</h2>
				)}

				{/* Body Segment (Standard Text Post Configuration) */}
				{postType === "text" && post.body && (
					<div className="text-[14px] text-white/70 leading-relaxed max-w-none whitespace-pre-wrap">
						{post.body}
					</div>
				)}

				{/* Link Projection Nested Block Architecture */}
				{postType === "link" && (
					<div
						onClick={(e) => e.stopPropagation()}
						className="mt-2 flex flex-col border border-white/10 rounded-2xl overflow-hidden bg-[#181818] cursor-pointer hover:border-white/20 transition-all max-w-3xl"
					>
						{/* Generic OpenGraph Block Mask (Grey preview plane) */}
						<div className="h-44 w-full bg-[#111111] border-b border-white/5 flex items-center justify-center relative group">
							<span className="text-white/20 text-sm font-medium z-10 flex items-center gap-2 group-hover:text-white/40 transition-colors">
								<LinkIcon size={16} />
								link preview image
							</span>
						</div>
						<div className="p-4 bg-white/[0.02]">
							<div className="text-[11px] text-white/40 mb-1 truncate">
								{post.link_url || "external domain.com"}
							</div>
							<h3 className="font-semibold text-white/90 text-[15px] leading-tight truncate">
								{post.title || post.link_url || "Link Destination"}
							</h3>
							<p className="text-[13px] text-white/50 mt-1 line-clamp-1">
								Click to navigate to the external resource.
							</p>
						</div>
					</div>
				)}
				{/* {post.body && (
					<div className="text-[14px] text-white/70 leading-relaxed max-w-none whitespace-pre-wrap mt-3">
						{post.body}
					</div>
				)} */}

				{/* Native Image Grid Media Mosaic Framework */}
				{postType === "image" && post.media && post.media.length > 0 && (
					<>
						{/* Body Segment (Standard Text Post Configuration) */}
						{postType === "text" && post.body && (
							<div className="text-[14px] text-white/70 leading-relaxed max-w-none whitespace-pre-wrap">
								{post.body}
							</div>
						)}

						<div className="mt-2 space-y-3">
							{/* Flex Mosaic Structure */}
							<div className="w-full max-w-3xl border border-white/5 rounded-2xl overflow-hidden bg-[#111111]">
								{/* Single Layout Payload */}
								{post.media.length === 1 && (
									<div
										onClick={(e) => openCarousel(e, 0)}
										className="w-full max-h-[500px] bg-[#0f0f0f] flex relative items-center justify-center cursor-zoom-in"
									>
										<img
											src={post.media[0].url}
											className="w-full max-h-[500px] object-contain"
											alt="Image representation 1"
										/>
									</div>
								)}

								{/* Dual Image Structural Block */}
								{post.media.length === 2 && (
									<div className="grid grid-cols-2 gap-[2px] bg-black w-full max-h-[400px] aspect-video cursor-zoom-in">
										<div
											className="relative w-full h-full bg-[#0f0f0f]"
											onClick={(e) => openCarousel(e, 0)}
										>
											<img
												src={post.media[0].url}
												className="absolute inset-0 w-full h-full object-cover hover:opacity-90 transition-opacity"
											/>
										</div>
										<div
											className="relative w-full h-full bg-[#0f0f0f]"
											onClick={(e) => openCarousel(e, 1)}
										>
											<img
												src={post.media[1].url}
												className="absolute inset-0 w-full h-full object-cover hover:opacity-90 transition-opacity"
											/>
										</div>
									</div>
								)}


								{/* Triangular Stack Logic Layout for exactly 3 attachments */}
								{post.media.length === 3 && (
									<div className="flex flex-col gap-[2px] bg-black w-full min-h-[300px] cursor-zoom-in">
										{/* Primary Node Frame */}
										<div
											className="w-full relative bg-[#0f0f0f] aspect-[2/1]"
											onClick={(e) => openCarousel(e, 0)}
										>
											<img
												src={post.media[0].url}
												className="absolute inset-0 w-full h-full object-cover hover:opacity-90 transition-opacity"
											/>
										</div>
										{/* Binary Split Footer Frame */}
										<div className="flex w-full gap-[2px] aspect-[4/1]">
											<div
												className="w-1/2 relative bg-[#0f0f0f]"
												onClick={(e) => openCarousel(e, 1)}
											>
												<img
													src={post.media[1].url}
													className="absolute inset-0 w-full h-full object-cover hover:opacity-90 transition-opacity"
												/>
											</div>
											<div
												className="w-1/2 relative bg-[#0f0f0f]"
												onClick={(e) => openCarousel(e, 2)}
											>
												<img
													src={post.media[2].url}
													className="absolute inset-0 w-full h-full object-cover hover:opacity-90 transition-opacity"
												/>
											</div>
										</div>
									</div>
								)}

								{/* 2x2 Mosaic Grid for 4 or more attachments */}
								{post.media.length >= 4 && (
									<div className="grid grid-cols-2 grid-rows-2 gap-[2px] bg-black w-full aspect-square sm:aspect-video cursor-zoom-in">
										{post.media.slice(0, 4).map((img, idx) => (
											<div
												key={idx}
												className="relative w-full h-full bg-[#0f0f0f] overflow-hidden"
												onClick={(e) => openCarousel(e, idx)}
											>
												<img
													src={img.url}
													className="absolute inset-0 w-full h-full object-cover hover:opacity-90 transition-opacity"
												/>
												{/* Masking overlay text for N extensions (on the 4th item) */}
												{idx === 3 && post.media.length > 4 && (
													<div className="absolute inset-0 bg-black/60 flex items-center justify-center backdrop-blur-[2px]">
														<span className="text-white font-bold text-lg tracking-wide hover:scale-105 transition-transform">
															+{post.media.length - 4} more
														</span>
													</div>
												)}
											</div>
										))}
									</div>
								)}
							</div>

							{/* Drop textual property physically beneath the media array matrix */}

						</div>
					</>



				)}

				{/* Dynamic Metrics Footer Strip Row */}
				<div className="flex items-center gap-4 sm:gap-6 mt-auto text-white/50 font-medium text-[13px] pt-2">
					<button
						className={`flex items-center gap-2 group transition-colors ${userLiked ? "text-red-400" : "hover:text-red-400"}`}
						onClick={(e) => toggle_post_vote(e, "like")}
						disabled={voting}
					>
						<div className="p-1.5 rounded-full group-hover:bg-red-400/10 transition-colors">
							<Heart
								size={18}
								className={`transition-colors ${userLiked ? "fill-red-400" : ""}`}
							/>
						</div>
						<span>{likes}</span>
					</button>

					<button
						className="flex items-center gap-2 hover:text-white/80 transition-colors group"
						onClick={(e) => e.stopPropagation()}
					>
						<div className="p-1.5 rounded-full group-hover:bg-white/10 transition-colors">
							<MessageSquare size={18} />
						</div>
						<span>{post.comment_count || 0}</span>
					</button>



					<button
						className="flex items-center gap-2 hover:text-white/80 transition-colors group"
						onClick={(e) => e.stopPropagation()}
					>
						<div className="p-1.5 rounded-full group-hover:bg-white/10 transition-colors">
							<Share size={18} />
						</div>
					</button>
				</div>

			</div>

			{/* Hidden Structural Carousel Full-Screen Map */}
			{postType === "image" && post.media && post.media.length > 0 && (
				<Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
					<DialogContent className="max-w-5xl h-[90vh] p-0 bg-transparent border-none shadow-none flex items-center justify-center">
						<DialogTitle className="sr-only">Image Gallery Content</DialogTitle>
						<DialogDescription className="sr-only">
							Expanded active media carousel
						</DialogDescription>

						<Carousel
							opts={{ startIndex: selectedIndex, loop: true }}
							className="w-full max-w-4xl"
						>
							<CarouselContent>
								{/* Automatically sorts by position map to ensure structural compliance */}
								{post.media
									.sort((a, b) => a.position - b.position)
									.map((img, idx) => (
										<CarouselItem
											key={idx}
											className="flex items-center justify-center"
										>
											<img
												src={img.url}
												className="max-h-[85vh] max-w-full object-contain rounded-lg shadow-[0_0_50px_rgba(0,0,0,0.5)]"
												alt={`Media expansion ${idx}`}
											/>
										</CarouselItem>
									))}
							</CarouselContent>
							<CarouselPrevious className="left-[-4rem] h-12 w-12 border-white/20 bg-black/50 text-white hover:bg-black hover:text-white transition-opacity" />
							<CarouselNext className="right-[-4rem] h-12 w-12 border-white/20 bg-black/50 text-white hover:bg-black hover:text-white transition-opacity" />
						</Carousel>
					</DialogContent>
				</Dialog>
			)}

			<UpdatePostDialog
				post={post}
				open={updateOpen}
				setOpen={setUpdateOpen}
			/>

			<AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
				<AlertDialogContent className="bg-[#1c1c1c] border border-white/10 rounded-2xl text-white">
					<AlertDialogHeader>
						<AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
						<AlertDialogDescription className="text-white/50">
							This action cannot be undone. This will permanently delete your post
							and remove its data from our servers.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel className="bg-white/5 border border-white/10 text-white hover:bg-white/10 hover:text-white rounded-xl">Cancel</AlertDialogCancel>
						<AlertDialogAction
							onClick={handleDelete}
							className="bg-red-500 text-white hover:bg-red-600 border-none rounded-xl"
						>
							Delete
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</div>
	);
}
