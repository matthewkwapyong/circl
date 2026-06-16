"use client";

import React, { useState } from "react";
import { useSessionStore } from "@/app/store/session";

export function CommentInput({ 
    onSubmit, 
    placeholder = "Add a comment...", 
    autoFocus = false,
    onCancel,
    submitLabel = "Post comment",
    initialValue = ""
}) {
    const [body, setBody] = useState(initialValue);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const user = useSessionStore(state => state.user);

    const handleSubmit = async () => {
        if (!body.trim() || isSubmitting) return;
        
        setIsSubmitting(true);
        try {
            await onSubmit(body);
            setBody("");
        } catch (err) {
            console.error("Failed to post comment:", err);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="bg-[#1c1c1c] border border-white/5 rounded-xl p-4 sm:p-5 shadow-sm transition-all focus-within:border-white/20">
            <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full overflow-hidden shrink-0 mt-0.5 border border-white/10 flex items-center justify-center bg-zinc-800">
                    {user?.avatar_url ? (
                        <img src={user.avatar_url} alt="" className="w-full h-full object-cover" />
                    ) : (
                        <div className="w-full h-full bg-gradient-to-tr from-cyan-900 to-indigo-900 flex items-center justify-center text-[10px] font-bold text-white uppercase">
                            {user?.username?.substring(0, 2) || "U"}
                        </div>
                    )}
                </div>
                <div className="flex-1 flex flex-col">
                    <textarea
                        className="w-full min-h-[100px] bg-transparent resize-none text-[14px] text-white/90 placeholder:text-white/30 focus:outline-none py-1"
                        placeholder={placeholder}
                        value={body}
                        onChange={(e) => setBody(e.target.value)}
                        autoFocus={autoFocus}
                    ></textarea>

                    <div className="flex justify-end gap-3 mt-2 pt-3 border-t border-white/5">
                        {onCancel && (
                            <button 
                                onClick={onCancel}
                                className="px-4 py-2 text-white/40 hover:text-white text-xs font-medium transition-colors"
                            >
                                Cancel
                            </button>
                        )}
                        <button 
                            onClick={handleSubmit}
                            disabled={!body.trim() || isSubmitting}
                            className="px-5 py-2 bg-[#42815f] hover:bg-[#4a936a] disabled:opacity-50 disabled:cursor-not-allowed text-white/90 hover:text-white text-xs font-medium rounded-md transition-colors shadow-sm cursor-pointer whitespace-nowrap active:scale-[0.98]"
                        >
                            {isSubmitting ? "Posting..." : submitLabel}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
