"use client";

import React, { useState, useEffect } from "react";
import { ChevronRight, Loader2 } from "lucide-react";
import { fetchComments, createComment ,deleteComment} from "@/lib/api";
import { CommentInput } from "./CommentInput";
import { CommentItem } from "./CommentItem";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { checkSuspendedUser } from "@/lib/auth-guard";
import { useSessionStore } from "@/app/store/session";

export function CommentSection({ communitySlug, postId, initialCommentCount }) {
    const [comments, setComments] = useState([]);
    const [nextCursor, setNextCursor] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [totalCount, setTotalCount] = useState(initialCommentCount || 0);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [deletingCommentID, setDeletingCommentID] = useState(false);


    const loadComments = async (cursor = null) => {
        setIsLoading(true);
        try {
            const res = await fetchComments(communitySlug, postId, cursor);
            if (res.ok) {
                const data = await res.json();
                if (cursor) {
                    setComments(prev => [...prev, ...data.data]);
                } else {
                    setComments(data.data);
                }
                setNextCursor(data.next_cursor);
            }
        } catch (err) {
            console.error("Failed to load comments:", err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (communitySlug && postId) {
            loadComments();
        }
    }, [communitySlug, postId]);

    const user = useSessionStore((state) => state.user);

    const handleCreateComment = async (body) => {
        if (checkSuspendedUser(user)) return;
        try {
            const res = await createComment(communitySlug, postId, { body });
            if (res.ok) {
                const newComment = await res.json();
                setComments(prev => [newComment, ...prev]);
                setTotalCount(prev => prev + 1);
            }
        } catch (err) {
            console.error("Failed to create comment:", err);
            throw err;
        }
    };

    const handleDeleteSuccess = (id) => {
        setComments(prev => prev.filter(c => c.id !== id));
        setTotalCount(prev => Math.max(0, prev - 1));
    };
    const startDelete = async (comment_id) => {
        setDeletingCommentID(comment_id)
        setDeleteDialogOpen(true)
    }
    const handleDelete = async () => {
        // if (!confirm("Are you sure you want to delete this comment?")) return;
        try {
            const res = await deleteComment(communitySlug, postId, deletingCommentID);
            if (res.ok) {
                toast.success("Comment deleted");
                handleDeleteSuccess(deletingCommentID);
            } else {
                toast.error("Failed to delete comment");
            }
            setDeletingCommentID(null)
            setDeleteDialogOpen(false);
        } catch (err) {
            console.error("Failed to delete comment:", err);
            toast.error("Network error deleting comment");
        }
    };

    return (
        <div className="flex flex-col gap-2">
            {/* Header Configuration Matrix */}
            <div className="mb-6 px-1">
                <h2 className="text-[#F9F3E9] text-[22px] font-serif tracking-tight">Comments</h2>
            </div>

            {/* Top Level Input */}
            <CommentInput onSubmit={handleCreateComment} />

            {/* Comments List */}
            <div className="flex flex-col divide-y divide-[rgba(255,255,255,0.06)] mt-6">
                {comments?.map(comment => (
                    <CommentItem
                        key={comment.id}
                        comment={comment}
                        communitySlug={communitySlug}
                        postId={postId}
                        deletehandler={startDelete}
                        onDeleteSuccess={handleDeleteSuccess}
                    />
                ))}
            </div>

            <div className="flex justify-center mt-6">
                {nextCursor && (
                    <button
                        onClick={() => loadComments(nextCursor)}
                        disabled={isLoading}
                        className="px-8 py-4 bg-white/10 hover:bg-white/20 text-white rounded-full text-xs font-semibold transition-all cursor-pointer disabled:opacity-50 flex items-center gap-2 select-none"
                    >
                        {isLoading ? (
                            <>
                                <Loader2 size={14} className="animate-spin" />
                                Loading comments...
                            </>
                        ) : (
                            "Load more comments"
                        )}
                    </button>
                )}
            </div>
            {/* Pagination Action */}

            {comments?.length === 0 && !isLoading && (
                <div className="text-center py-12 text-white/20 text-sm italic">
                    No comments yet. Be the first to share your thoughts!
                </div>
            )}

            {isLoading && comments?.length === 0 && (
                <div className="flex justify-center py-12">
                    <div className="w-6 h-6 border-2 border-white/10 border-t-white/40 rounded-full animate-spin"></div>
                </div>
            )}

            <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <AlertDialogContent className="bg-[#1c1c1c] border border-white/10 rounded-2xl text-white">
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription className="text-white/50">
                            This action cannot be undone. This will permanently delete your comment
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
