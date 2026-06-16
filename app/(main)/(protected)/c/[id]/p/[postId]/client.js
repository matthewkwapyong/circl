"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { formatDistanceToNow } from "date-fns";
import {
	ThumbsUp,
	ThumbsDown,
	MessageSquare,
	Share2,
	MoreHorizontal,
	ChevronRight,
	Loader2,
} from "lucide-react";
import { useCommunityStore } from "@/store/communityStore";
import { useSessionStore } from "@/app/store/session";
import { useUserCommunitiesStore } from "@/store/userCommunitiesStore";
import { apiFetch, apiFetchCommunity } from "@/lib/api";
import { CommentSection } from "../../../components/CommentSection";
import { UpdatePostDialog } from "../../../components/UpdatePostDialog";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { Edit2, Trash2,  } from "lucide-react";
import { toast } from "sonner";

export default function SinglePostClient({ communityId, postId }) {
	const router = useRouter();
	const storePost = useCommunityStore((state) =>
		state.posts.find((p) => p.id === postId),
	);
	const fetchSinglePost = useCommunityStore((state) => state.fetchSinglePost);

	// We optionally extract community context just for breadcrumbs.
	// If you need the community object name, you might fetch it if it's missing, but we assume the user navigated from c/[id]
	const community = useCommunityStore((state) => state.community);
	const likePost = useCommunityStore((state) => state.likePost);
	const unlikePost = useCommunityStore((state) => state.unlikePost);

	const [post, setPost] = useState(storePost);
	const [isLoading, setIsLoading] = useState(!storePost);
	const [likes, setLikes] = useState(storePost ? storePost.likes || 0 : 0);
	const [userLiked, setUserLiked] = useState(storePost?.is_liked);
	const [voting, setVoting] = useState(false);
	const [updateOpen, setUpdateOpen] = useState(false);
	const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
	const user = useSessionStore((state) => state.user);
	const joinedCommunities = useUserCommunitiesStore((state) => state.joinedCommunities);

	const userCommunity = joinedCommunities.find(c => (c.community_id === communityId) || (c.community_slug === communityId));
	const isAdmin = userCommunity?.role === "owner" || userCommunity?.role === "moderator";
	const isAuthor = user?.id === post?.author_id;

	const removePost = useCommunityStore((state) => state.removePost);

	const handleDelete = async () => {
		
		try {
			const slug = community?.slug || communityId;
			const res = await apiFetchCommunity(`/community/posts/${slug}/${post.id}`, {
				method: "DELETE"
			});
			if (res.ok) {
				removePost(post.id);
				toast.success("Post Deleted");
				router.push(`/c/${slug}`);
			} else {
				toast.error("Failed to delete post");
			}
		} catch (error) {
			toast.error("Network error deleting post");
		}
	};
	useEffect(() => {
		if (!storePost) {
			setIsLoading(true);
			fetchSinglePost(communityId, postId).then((fetchedPost) => {
				if (fetchedPost) {
					setPost(fetchedPost);
					setLikes(fetchedPost.likes || 0);
					setUserLiked(fetchedPost.is_liked);
				}
				setIsLoading(false);
			});
		} else {
			setPost(storePost);
		}
	}, [communityId, postId, storePost, fetchSinglePost]);

	const handleVote = async (action) => {
		if (voting || !post) return;

		// Save previous state for rollback
		const prevLikes = likes;
		const prevUserVote = userLiked;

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
			const slug = community?.slug || communityId;
			await apiFetchCommunity(
				`/community/posts/${slug}/${post.id}/vote/${action2}`,
				{ method: "POST" },
			);
		} catch {
			setLikes(prevLikes);
			setUserLiked(prevUserVote);
		} finally {
			setVoting(false);
		}	
	};

	if (isLoading) {
		return (
			<div className="w-full min-h-screen bg-background flex justify-center items-center">
				<Loader2 size={32} className="animate-spin text-white/20" />
			</div>
		);
	}

	if (!post) {
		return (
			<div className="w-full min-h-screen bg-background flex justify-center items-center flex-col">
				<h2 className="text-white font-bold text-xl mb-2">Post Not Found</h2>
				<p className="text-white/50 text-sm">
					This post may have been deleted or the URL is incorrect.
				</p>
				<button
					onClick={() => router.back()}
					className="mt-6 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-white text-sm transition-colors"
				>
					Go Back
				</button>
			</div>
		);
	}

	let relativeTime = "";
	try {
		if (post.created_at) {
			relativeTime = formatDistanceToNow(new Date(post.created_at + "Z"), {
				addSuffix: true,
			});
		}
	} catch (e) {}

	const authorHandle = post?.author?.username
		? post.author.username
		: "anonymous";
	const authorInitials = authorHandle.substring(5, 7).toUpperCase();
	const postType = post.post_type || "text";

	return (
		<div className="w-full min-h-screen bg-background text-foreground">
			{/* Context Breadcrumbs Array */}
			<div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 pb-2">
				<div className="flex items-center text-[11px] font-medium text-white/40 tracking-wide uppercase group cursor-pointer w-fit">
					<span
						className="hover:text-white/60 transition-colors"
						onClick={() => router.push(`/c/${communityId}`)}
					>
						{community?.name || `Community`}
					</span>
					<ChevronRight size={12} className="mx-2 opacity-50" />
					<span className="text-white/80 cursor-default line-clamp-1 max-w-[200px] truncate normal-case">
						{post.title || "Post"}
					</span>
				</div>
			</div>

			{/* Post Wrapper Canvas */}
			<div className="max-w-4xl mx-auto px-4 sm:px-6 pb-20 mt-4">
				<div className="bg-[#1c1c1c] border border-white/5 rounded-xl p-6 sm:p-8 shadow-sm relative">
					{/* Header Anchor Row */}
					<div className="flex items-center justify-between mb-6">
						<div className="flex items-center gap-3 text-sm group cursor-pointer w-fit">
							<div className="w-8 h-8 rounded-full bg-[#f97316] overflow-hidden flex items-center justify-center text-[10px] font-bold text-white shadow-inner shrink-0">
								<img
									src="/placeholder-avatar.jpg"
									alt=""
									className="w-full h-full object-cover"
									onError={(e) => {
										e.target.style.display = "none";
										e.target.parentElement.innerText = authorInitials;
									}}
								/>
							</div>
							<div className="flex flex-col">
								<div className="flex items-center gap-2">
									<span className="font-semibold text-white/90 group-hover:underline">
										{authorHandle}
									</span>
									<span className="text-white/30 text-xs">•</span>
									<span className="text-[12px] font-medium text-white/40">
										{relativeTime}
									</span>
									{post.updated_at && post.created_at !== post.updated_at && (
										<span className="text-white/30 text-[11px] italic">
											(edited)
										</span>
									)}
								</div>
							</div>
						</div>

						{(isAuthor || isAdmin) && (
							<DropdownMenu>
								<DropdownMenuTrigger asChild>
									<button className="text-white/30 hover:text-white transition-colors p-2 -my-2 -mr-2 rounded-lg hover:bg-white/5">
										< MoreHorizontal size={20} />
									</button>
								</DropdownMenuTrigger>
								<DropdownMenuContent align="end" className="bg-[#1c1c1c] border-white/10 text-white">
									{isAuthor && (
										<DropdownMenuItem 
											onClick={() => setUpdateOpen(true)}
											className="hover:bg-white/10 cursor-pointer flex items-center gap-2 text-sm"
										>
											<Edit2 size={14} className="opacity-70" />
											Edit Post
										</DropdownMenuItem>
									)}
									<DropdownMenuItem 
										onClick={() => setDeleteDialogOpen(true)}
										className="text-red-400 hover:bg-red-400/10 focus:text-red-400 cursor-pointer flex items-center gap-2 text-sm"
									>
										<Trash2 size={14} className="opacity-70" />
										Delete Post
									</DropdownMenuItem>
								</DropdownMenuContent>
							</DropdownMenu>
						)}
					</div>

					{/* Content Payload Blocks */}
					<div className="mb-8">
						{post.title && (
							<h1 className="text-2xl sm:text-[22px] font-bold text-white/90 leading-snug mb-4 tracking-tight">
								{post.title}
							</h1>
						)}
						{post.body && (
							<p className="text-[14px] leading-relaxed text-white/70 whitespace-pre-wrap">
								{post.body}
							</p>
						)}
					</div>

					{/* Isolated Dynamic Media Map */}
					{postType === "image" && post.media && post.media.length > 0 && (
						<div className="mb-8 mt-2">
							{post.media.length === 1 && (
								<div className="w-full rounded-xl overflow-hidden bg-[#0f0f0f] border border-white/5 shadow-inner">
									<img
										src={post.media[0].url}
										className="w-full object-contain max-h-[700px]"
										alt="Post attachment"
									/>
								</div>
							)}

							{post.media.length === 2 && (
								<div className="grid grid-cols-2 gap-3 w-full h-[400px] sm:h-[500px]">
									<div className="relative bg-[#0f0f0f] rounded-xl overflow-hidden shadow-inner border border-white/5">
										<img
											src={post.media[0].url}
											className="absolute inset-0 w-full h-full object-cover hover:scale-[1.02] transition-transform duration-500"
										/>
									</div>
									<div className="relative bg-[#0f0f0f] rounded-xl overflow-hidden shadow-inner border border-white/5">
										<img
											src={post.media[1].url}
											className="absolute inset-0 w-full h-full object-cover hover:scale-[1.02] transition-transform duration-500"
										/>
									</div>
								</div>
							)}

							{/* Triangular Stack Logic for exactly 3 attachments */}
							{post.media.length === 3 && (
								<div className="grid grid-cols-2 gap-3 w-full h-[500px] sm:h-[600px]">
									<div className="relative bg-[#0f0f0f] rounded-xl overflow-hidden row-span-2 shadow-inner border border-white/5 group cursor-zoom-in">
										<img
											src={post.media[0].url}
											className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
										/>
									</div>
									<div className="relative bg-[#0f0f0f] rounded-xl overflow-hidden shadow-inner border border-white/5 group cursor-zoom-in">
										<img
											src={post.media[1].url}
											className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
										/>
									</div>
									<div className="relative bg-[#0f0f0f] rounded-xl overflow-hidden shadow-inner border border-white/5 group cursor-zoom-in">
										<img
											src={post.media[2].url}
											className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
										/>
									</div>
								</div>
							)}

							{/* 2x2 Mosaic Grid for 4 or more attachments */}
							{post.media.length >= 4 && (
								<div className="grid grid-cols-2 grid-rows-2 gap-3 w-full aspect-square sm:aspect-video cursor-zoom-in">
									{post.media.slice(0, 4).map((img, idx) => (
										<div 
											key={idx}
											className="relative w-full h-full bg-[#0f0f0f] rounded-xl overflow-hidden shadow-inner border border-white/5 group"
										>
											<img
												src={img.url}
												className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
											/>
											{/* Masking overlay text for N extensions (on the 4th item) */}
											{idx === 3 && post.media.length > 4 && (
												<div className="absolute inset-0 bg-black/40 backdrop-blur-sm z-10 flex items-center justify-center">
													<span className="text-white font-bold text-2xl tracking-widest hover:scale-105 transition-all">
														+{post.media.length - 4}
													</span>
												</div>
											)}
										</div>
									))}
								</div>
							)}
						</div>
					)}

					{/* Isolated Nested Link Block */}
					{postType === "link" && post.link_url && (
						<a
							href={post.link_url}
							target="_blank"
							rel="noopener noreferrer"
							className="block mb-8 border border-white/10 rounded-xl overflow-hidden hover:border-white/20 transition-all bg-[#0f0f0f]"
						>
							<div className="p-5 flex flex-col gap-1">
								<span className="text-[11px] font-medium text-indigo-400 uppercase tracking-wider mb-1">
									External Link
								</span>
								<h3 className="text-white/90 font-medium truncate">
									{post.title || post.link_url}
								</h3>
								<span className="text-white/40 text-xs truncate mt-1">
									{post.link_url}
								</span>
							</div>
						</a>
					)}

					{/* Social Footprint Metric Action Bar */}
					<div className="flex items-center gap-3 pt-6 pb-2 border-t border-white/5 mt-4">
						<div className="flex items-center bg-white/5 hover:bg-white/10 transition-colors rounded-full border border-white/5 overflow-hidden">
							<button
								onClick={() => handleVote("like")}
								disabled={voting}
								className={`px-4 py-2 transition-colors flex items-center gap-2 text-sm font-semibold ${
									userLiked
										? "text-orange-400"
										: "text-white/60 hover:text-orange-300"
								}`}
							>
								<span>{likes}</span>
								<ThumbsUp
									size={18}
									className={userLiked ? "fill-orange-400/20" : ""}
								/>
							</button>
							{/* <div className="w-[1px] h-4 bg-white/10"></div>
                            <button
                                onClick={() => handleVote('dislike')}
                                disabled={voting}
                                className={`px-4 py-2 transition-colors flex items-center gap-2 text-sm font-semibold ${
                                    userVote === 'dislike' ? 'text-indigo-400' : 'text-white/60 hover:text-indigo-300'
                                }`}
                            >
                                <span>{dislikes}</span>
                                <ThumbsDown size={18} className={userVote === 'dislike' ? 'fill-indigo-400/20' : ''} />
                            </button>*/}
						</div>

						<button className="flex items-center gap-2 bg-white/5 hover:bg-white/10 transition-colors rounded-full border border-white/5 px-4 py-1.5 text-xs font-semibold text-white/60 hover:text-white">
							<MessageSquare size={16} /> 12 comments
						</button>

						<button className="flex items-center gap-2 bg-white/5 hover:bg-white/10 transition-colors rounded-full border border-white/5 px-4 py-1.5 text-xs font-semibold text-white/60 hover:text-white ml-auto sm:ml-0">
							<Share2 size={16} /> share
						</button>
					</div>
				</div>

				{/* Comments Architectural Boundary */}
				<div className="mt-8">
					<CommentSection
						communitySlug={community?.slug || communityId}
						postId={postId}
						initialCommentCount={post.comment_count}
					/>
				</div>
			</div>

			<UpdatePostDialog 
				post={post}
				open={updateOpen}
				setOpen={setUpdateOpen}
				onSuccess={(updatedPost) => setPost(updatedPost)}
			/>

			<AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
				<AlertDialogContent className="bg-[#1c1c1c] border-white/10 text-white">
					<AlertDialogHeader>
						<AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
						<AlertDialogDescription className="text-white/50">
							This action cannot be undone. This will permanently delete your post
							and remove its data from our servers.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel className="bg-white/5 border-white/10 text-white hover:bg-white/10 hover:text-white">Cancel</AlertDialogCancel>
						<AlertDialogAction 
							onClick={handleDelete}
							className="bg-red-500 text-white hover:bg-red-600 border-none"
						>
							Delete
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</div>
	);
}
