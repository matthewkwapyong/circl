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
        <div className="rounded-2xl p-4 sm:p-2 transition-all relative">
            <div className="flex gap-4">
                {/* <div className="w-8 h-8 rounded-full overflow-hidden shrink-0 mt-0.5 border border-[rgba(255,255,255,0.08)] flex items-center justify-center bg-zinc-800">
                    {user?.avatar_url ? (
                        <img src={user.avatar_url} alt="" className="w-full h-full object-cover" />
                    ) : (
                        <div className="w-full h-full bg-gradient-to-tr from-cyan-900 to-indigo-900 flex items-center justify-center text-[10px] font-bold text-white uppercase">
                            {user?.username?.substring(0, 2) || "U"}
                        </div>
                    )}
                </div> */}
                <div className="flex-1 flex flex-col p-3 border-b border-[rgba(255,255,255,0.06)]">
                    <textarea
                        className="w-full min-h-[80px] bg-transparent resize-none text-[15px] text-[#F2F1ED] placeholder:text-[#8B8B8F]/70 focus:outline-none py-1"
                        placeholder={placeholder}
                        value={body}
                        onChange={(e) => setBody(e.target.value)}
                        autoFocus={autoFocus}
                    ></textarea>

                    {(body.trim().length > 0 || onCancel) && (
                        <div className="flex justify-end gap-3 mt-2 pt-3">
                            {onCancel && (
                                <button 
                                    onClick={onCancel}
                                    className="px-4 py-2 text-[#8B8B8F] hover:text-[#F2F1ED] text-xs font-medium transition-colors"
                                >
                                    Cancel
                                </button>
                            )}
                            <button 
                                onClick={handleSubmit}
                                disabled={!body.trim() || isSubmitting}
                                className="px-5 py-2 bg-[#F9F3E9] hover:bg-[#EDE5D5] text-[#18181B] shadow-[0_0_0_1px_rgba(249,243,233,0.15),_0_4px_12px_rgba(249,243,233,0.15)] disabled:opacity-50 disabled:cursor-not-allowed text-[13px] font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap active:scale-[0.98]"
                            >
                                {isSubmitting ? "Posting..." : submitLabel}
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
