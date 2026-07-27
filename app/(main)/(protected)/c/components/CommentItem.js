"use client";

import React, { useState, useEffect } from "react";
import { formatDistanceToNow } from "date-fns";
import {
	ThumbsUp,
	ThumbsDown,
	MessageSquare,
	MoreHorizontal,
	Reply,
	Trash2,
	ChevronDown,
	Heart,
	Loader2
} from "lucide-react";
import { useSessionStore } from "@/app/store/session";
import {
	voteComment,
	deleteComment,
	updateComment,
	fetchReplies,
	createComment,
} from "@/lib/api";
import { CommentInput } from "./CommentInput";
import { Edit2 } from "lucide-react";
import { toast } from "sonner";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useUserCommunitiesStore } from "@/store/userCommunitiesStore";
import { checkSuspendedUser } from "@/lib/auth-guard";

export function CommentItem({
	comment,
	communitySlug,
	postId,
	onDeleteSuccess,
	deletehandler
}) {
	// const authUser = useAuthStore((state) => state.user);
	const authUser = useSessionStore((state) => state.user);
	const [isReplying, setIsReplying] = useState(false);
	const [likes, setLikes] = useState(comment.likes || 0);
	const [voting, setVoting] = useState(false);
	const [replies, setReplies] = useState([]);
	const [nextCursor, setNextCursor] = useState(null);
	const [isLoadingReplies, setIsLoadingReplies] = useState(false);
	const [showReplies, setShowReplies] = useState(false);
	const [userLiked, setUserLiked] = useState(comment?.is_liked || false);
	const [isEditing, setIsEditing] = useState(false);
	const [commentBody, setCommentBody] = useState(comment.body || "");

	const joinedCommunities = useUserCommunitiesStore((state) => state.joinedCommunities);
	const userCommunity = joinedCommunities.find(c => c.community_slug === communitySlug || c.community_id === communitySlug);
	const isAdmin = userCommunity?.role === "owner" || userCommunity?.role === "moderator";
	const isAuthor = authUser?.id === comment.author_id;
	const handleVote = async (action) => {
		if (checkSuspendedUser(authUser)) return;
		if (voting) return;
		const prevLikes = likes;

		let newLikes = likes;

		let action2 = userLiked ? "unlike" : "like";

		if (action2 === "like") {
			newLikes++;
			setUserLiked(true);
		} else {
			newLikes--;
			setUserLiked(false);
		}
		setLikes(newLikes);
		setVoting(true);

		try {
			await voteComment(communitySlug, postId, comment.id, action2);
		} catch {
			setLikes(prevLikes);
			setUserVote(prevUserVote);
		} finally {
			setVoting(false);
		}
	};

	const handleDelete = async () => {
		if (!confirm("Are you sure you want to delete this comment?")) return;
		try {
			const res = await deleteComment(communitySlug, postId, comment.id);
			if (res.ok) {
				toast.success("Comment deleted");
				if (onDeleteSuccess) onDeleteSuccess(comment.id);
			} else {
				toast.error("Failed to delete comment");
			}
		} catch (err) {
			console.error("Failed to delete comment:", err);
			toast.error("Network error deleting comment");
		}
	};

	const handleUpdateSubmit = async (newBody) => {
		try {
			const res = await updateComment(communitySlug, postId, comment.id, {
				body: newBody,
			});
			if (res.ok) {
				setCommentBody(newBody);
				setIsEditing(false);
				toast.success("Comment updated");
				// const updated = await res.json();
			} else {
				toast.error("Failed to update comment");
			}
		} catch (err) {
			console.error("Failed to update comment:", err);
			toast.error("Network error updating comment");
		}
	};

	const loadReplies = async (cursor = null) => {
		setIsLoadingReplies(true);
		try {
			const res = await fetchReplies(communitySlug, postId, comment.id, cursor);
			if (res.ok) {
				const data = await res.json();
				if (cursor) {
					setReplies((prev) => [...prev, ...data.data]);
				} else {
					setReplies(data.data);
				}
				setNextCursor(data.next_cursor);
			}
		} catch (err) {
			console.error("Failed to load replies:", err);
		} finally {
			setIsLoadingReplies(false);
		}
	};

	const handleReplySubmit = async (body) => {
		if (checkSuspendedUser(authUser)) return;
		try {
			const res = await createComment(communitySlug, postId, {
				body,
				parent_id: comment.id,
			});
			if (res.ok) {
				const newReply = await res.json();
				setReplies((prev) => [newReply, ...prev]);
				setIsReplying(false);
				setShowReplies(true);
			}
		} catch (err) {
			console.error("Failed to post reply:", err);
		}
	};

	const toggleReplies = () => {
		if (!showReplies && replies.length === 0) {
			loadReplies();
		}
		setShowReplies(!showReplies);
	};

	let relativeTime = "";
	try {
		if (comment.created_at) {
			relativeTime = formatDistanceToNow(new Date(comment.created_at + "Z"), {
				addSuffix: true,
			});
		}
	} catch (e) { }

	return (
		<div className="flex flex-col gap-3 py-4">
			<div className="flex gap-3">
				<div className="w-8 h-8 rounded-full bg-indigo-500/80 border border-indigo-500/30 flex items-center justify-center text-[11px] font-bold text-white overflow-hidden shrink-0 mt-0.5">
					<img
						src={`https://pub-b4125e9bb502433a832d463d7a6f5ac9.r2.dev/profiles/${comment.author_id}`}
						alt=""
						className="w-full h-full object-cover"
						onError={(e) => {
							e.target.style.display = "none";
							e.target.parentElement.innerText = comment.author?.username?.substring(0, 2).toUpperCase() || "";
						}}
					/>
				</div>

				<div className="flex-1 flex flex-col gap-1">
					{/* Header */}
					<div className="flex items-center gap-2 text-xs">
						<span className="font-semibold text-[#F2F1ED]">
							{comment.author.username ||
								`user_${comment.author_id.substring(0, 8)}`}
						</span>
						<span className="text-[rgba(255,255,255,0.06)] leading-none">•</span>
						<span className="text-[#8B8B8F]">{relativeTime}</span>

						{(isAuthor || isAdmin) && !comment.is_deleted && (
							<DropdownMenu>
								<DropdownMenuTrigger asChild>
									<button id={`comment-menu-trigger-${comment.id}`} className="text-white/40 hover:text-white transition-colors p-1 ml-auto">
										<MoreHorizontal size={16} />
									</button>
								</DropdownMenuTrigger>
								<DropdownMenuContent
									align="end"
									className="bg-[#181818] border border-white/10 text-white rounded-2xl shadow-2xl shadow-black/80 min-w-[120px] p-1.5"
								>
									{isAuthor && (
										<DropdownMenuItem
											onClick={() => setIsEditing(true)}
											className="focus:bg-white/10 hover:bg-white/10 cursor-pointer flex items-center gap-3 text-[14px] font-bold px-3 py-2.5 rounded-xl transition-colors outline-none"
										>
											<Edit2 size={18} className="opacity-80" />
											Edit Comment
										</DropdownMenuItem>
									)}
									<DropdownMenuItem
										onClick={() => deletehandler(comment.id)}
										className="text-red-500 focus:text-red-500 focus:bg-red-500/10 hover:bg-red-500/10 cursor-pointer flex items-center gap-3 text-[14px] font-bold px-3 py-2.5 rounded-xl transition-colors outline-none"
									>
										<Trash2 size={18} className="opacity-80" />
										Delete Comment
									</DropdownMenuItem>
								</DropdownMenuContent>
							</DropdownMenu>
						)}
					</div>

					{/* Body */}
					<div className="text-[14px] leading-relaxed text-[#F2F1ED]/90 whitespace-pre-wrap">
						{comment.is_deleted ? (
							<span className="italic text-[#8B8B8F]/70">[Comment deleted]</span>
						) : isEditing ? (
							<div className="mt-1">
								<CommentInput
									autoFocus
									initialValue={commentBody}
									submitLabel="Save changes"
									onSubmit={handleUpdateSubmit}
									onCancel={() => setIsEditing(false)}
								/>
							</div>
						) : (
							commentBody
						)}
					</div>

					{/* Actions */}
					<div className="flex items-center gap-4 mt-1 text-[#8B8B8F] text-[13px] font-medium transition-colors">
						<button
							onClick={() => handleVote("like")}
							disabled={voting}
							className={`flex items-center gap-1.5 transition-colors ${userLiked ? "text-[#F9F3E9]" : "hover:text-[#F9F3E9]"}`}
						>
							<Heart
								size={18}
								stroke={userLiked ? "none" : "currentColor"}
								className={`transition-colors ${userLiked ? "fill-red-400" : ""}`}
							/>
							<span>{likes}</span>
						</button>

						<button
							onClick={() => setIsReplying(!isReplying)}
							className="hover:text-[#F9F3E9] transition-colors"
						>
							Reply
						</button>

						{comment.child_count > 0 && (
							<button
								onClick={toggleReplies}
								className="hover:text-[#F2F1ED] transition-colors flex items-center gap-1.5"
							>
								<span>·</span>
								<span>{comment.child_count} replies</span>
							</button>
						)}


					</div>

					{/* Reply Input */}
					{isReplying && (
						<div className="mt-3">
							<CommentInput
								autoFocus
								placeholder={`Replying to ${comment.author.username}...`}
								submitLabel="Reply"
								onSubmit={handleReplySubmit}
								onCancel={() => setIsReplying(false)}
							/>
						</div>
					)}

					{/* Replies List */}
					{showReplies && (
						<div className="mt-2 border-l-2 border-[rgba(255,255,255,0.06)] pl-4 sm:pl-6 flex flex-col">
							{replies.map((reply) => (
								<CommentItem
									key={reply.id}
									comment={reply}
									communitySlug={communitySlug}
									postId={postId}
									onDeleteSuccess={(deletedId) => {
										setReplies((prev) =>
											prev.filter((r) => r.id !== deletedId),
										);
									}}
								/>
							))}
							{nextCursor && (
								<button
									onClick={() => loadReplies(nextCursor)}
									disabled={isLoadingReplies}
									className="px-6 py-3 bg-white/5 hover:bg-white/10 text-white/70 hover:text-white rounded-full text-xs font-semibold transition-all cursor-pointer disabled:opacity-50 flex items-center gap-2 select-none w-fit my-2"
								>
									{isLoadingReplies ? (
										<>
											<Loader2 size={12} className="animate-spin" />
											Loading replies...
										</>
									) : (
										"Load more replies"
									)}
								</button>
							)}
						</div>
					)}
				</div>
			</div>
		</div>
	);
}
