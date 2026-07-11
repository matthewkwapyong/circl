"use client";

import React, { useState } from "react";
import { useSessionStore } from "@/app/store/session";

export function CommentInput({
    onSubmit,
    placeholder = "Add a comment...",
    autoFocus = false,
    onCancel,
    submitLabel = "Comment",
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
        <div className="p-1 transition-all relative">
            <div className="flex gap-4">

                <div className="flex-1 flex flex-col">
                    <div className="bg-[#1C1C1D] rounded-2xl border border-[rgba(255,255,255,0.08)] p-3">
                        <textarea
                            className="w-full min-h-[30px] bg-transparent resize-none text-[15px] text-[#F2F1ED] placeholder:text-[#8B8B8F]/70 focus:outline-none py-1"
                            placeholder={placeholder}
                            value={body}
                            onChange={(e) => setBody(e.target.value)}
                            autoFocus={autoFocus}
                        ></textarea>
                    </div>

                    {(body.trim().length > 0 || onCancel) && (
                        <div className="flex justify-end gap-3 mt-3">
                            {onCancel && (
                                <button
                                    onClick={onCancel}
                                    className="px-4 py-2 text-[#8B8B8F] hover:text-[#F2F1ED] text-sm font-medium transition-colors"
                                >
                                    Cancel
                                </button>
                            )}
                            <button
                                onClick={handleSubmit}
                                disabled={!body.trim() || isSubmitting}
                                className="px-5 py-2 bg-[#F9F3E9] hover:bg-[#EDE5D5] text-[#18181B] disabled:opacity-50 disabled:cursor-not-allowed text-[14px] font-semibold rounded-xl transition-all cursor-pointer whitespace-nowrap active:scale-[0.98]"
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
