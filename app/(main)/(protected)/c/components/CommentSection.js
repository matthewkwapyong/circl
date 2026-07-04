"use client";

import React, { useState, useEffect } from "react";
import { ChevronRight } from "lucide-react";
import { fetchComments, createComment } from "@/lib/api";
import { CommentInput } from "./CommentInput";
import { CommentItem } from "./CommentItem";

export function CommentSection({ communitySlug, postId, initialCommentCount }) {
    const [comments, setComments] = useState([]);
    const [nextCursor, setNextCursor] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [totalCount, setTotalCount] = useState(initialCommentCount || 0);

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

    const handleCreateComment = async (body) => {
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

    return (
        <div className="flex flex-col gap-2">
            {/* Header Configuration Matrix */}
            <div className="flex items-center justify-between mb-4 px-1">
                <h3 className="text-[#F2F1ED] font-medium text-[15px]">{totalCount} comments</h3>
                <div className="flex items-center text-xs text-[#8B8B8F] cursor-pointer hover:text-[#F2F1ED] transition-colors font-medium">
                    Sort by: <span className="text-[#F2F1ED]/80 ml-1">Best</span> <ChevronRight size={12} className="ml-1 rotate-90 opacity-60" />
                </div>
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
                        onDeleteSuccess={handleDeleteSuccess}
                    />
                ))}
            </div>

            {/* Pagination Action */}
            {nextCursor && (
                <button 
                    onClick={() => loadComments(nextCursor)}
                    disabled={isLoading}
                    className="w-full py-4 text-sm font-semibold text-[#8B8B8F] hover:text-[#F9F3E9] transition-all bg-transparent rounded-xl mt-4 border border-[rgba(255,255,255,0.06)] hover:bg-[rgba(255,255,255,0.02)] shadow-[0_1px_3px_rgba(0,0,0,0.4)]"
                >
                    {isLoading ? "Loading..." : "Load more comments"}
                </button>
            )}
            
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
        </div>
    );
}
