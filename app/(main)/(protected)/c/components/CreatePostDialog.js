"use client";

import React, { useState, useRef } from "react";
import { Loader2, Image as ImageIcon, Link as LinkIcon, X } from "lucide-react";
import { toast } from "sonner";
import { apiFetchCommunity } from "@/lib/api";
import { useCommunityStore } from "@/store/communityStore";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger
} from "@/components/ui/dialog";
import { useSessionStore } from "@/app/store/session";

export function CreatePostDialog({ community, children, onSuccess }) {
    const [open, setOpen] = useState(false);
    const addPost = useCommunityStore(state => state.addPost);
    const user = useSessionStore(state => state.user);


    // Core state
    const [title, setTitle] = useState("");
    const [body, setBody] = useState("");

    // Media state
    const [images, setImages] = useState([]); // Array of { file, preview }
    const [linkUrl, setLinkUrl] = useState("");

    // UI state
    const [showLinkInput, setShowLinkInput] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const fileInputRef = useRef(null);

    // Derive Post Type automatically based on exact specifications
    let postType = "text";
    if (images.length > 0) {
        postType = "image";
    } else if (linkUrl.trim()) {
        postType = "link";
    }

    const resetState = () => {
        setTitle("");
        setBody("");
        // Clean URL objects if open dialogue resets
        if (images.length > 0) {
            images.forEach(img => URL.revokeObjectURL(img.preview));
        }
        setImages([]);
        setLinkUrl("");
        setShowLinkInput(false);
        setIsLoading(false);
    };

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files.length > 0) {
            const newFiles = Array.from(e.target.files);

            // Limit to max 5 explicitly
            setImages(prev => {
                const combined = [...prev];
                for (let file of newFiles) {
                    if (combined.length < 5) {
                        combined.push({ file, preview: URL.createObjectURL(file) });
                    }
                }
                return combined;
            });

            // Revert state if images selected: clear links
            setLinkUrl("");
            setShowLinkInput(false);
        }

        // Reset file input physically
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const handleImageRemove = (indexToRemove) => {
        setImages(prev => {
            const updated = [...prev];
            URL.revokeObjectURL(updated[indexToRemove].preview);
            updated.splice(indexToRemove, 1);
            return updated;
        });
    };

    const handleAddLinkClick = () => {
        setShowLinkInput(true);
        // Clear images if adding link
        if (images.length > 0) {
            images.forEach(img => URL.revokeObjectURL(img.preview));
            setImages([]);
        }
    };

    const handleSubmit = async () => {
        if (!title.trim()) {
            toast.error("Validation Error", { description: "You must provide a title." });
            return;
        }
        if (postType === "link" && !linkUrl.trim()) {
            toast.error("Validation Error", { description: "Link URL cannot be empty." });
            return;
        }

        setIsLoading(true);
        try {
            const formData = new FormData();
            formData.append("title", title);
            if (body.trim()) formData.append("body", body);
            formData.append("type", postType);

            if (postType === "link") formData.append("link_url", linkUrl);

            if (postType === "image") {
                images.forEach((imgObj) => {
                    formData.append("images", imgObj.file);
                });
            }

            const res = await apiFetchCommunity(`/community/posts/${community.id}`, {
                method: "POST",
                body: formData
            });

            if (res.ok) {
                // Instantly inject exact returned struct into the feed map
                const returnedPost = await res.json();
                addPost(returnedPost);

                toast.success("Post Created", { description: "Your post is now live!" });
                setOpen(false);
                resetState();
                if (onSuccess) onSuccess();
            } else {
                const errData = await res.json().catch(() => ({}));
                toast.error("Publishing Failed", { description: errData.message || "Could not create standard post." });
            }
        } catch (error) {
            console.error(error);
            toast.error("Network Error", { description: "Could not communicate with the server." });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={(val) => {
            if (!val && !isLoading) {
                setOpen(false);
                setTimeout(resetState, 200); // Wait for transition out
            } else if (val) {
                setOpen(true);
            }
        }}>
            <DialogTrigger asChild>
                {children}
            </DialogTrigger>
            <DialogContent className="sm:max-w-xl p-0 overflow-hidden border border-[rgba(255,255,255,0.06)] rounded-2xl bg-[#18181B] shadow-[0_1px_3px_rgba(0,0,0,0.4),_0_8px_24px_rgba(0,0,0,0.25)]">
                {/* <DialogHeader className="px-6 pt-6 pb-2 text-left">
                    <DialogTitle className="text-[22px] font-bold tracking-tight">Create Post</DialogTitle>
                </DialogHeader> */}

                <div className="px-6 py-4 space-y-4 max-h-[65vh] overflow-y-auto">
                    <div className="flex gap-3">
                        <div className="w-10 h-10 rounded-full overflow-hidden shrink-0 border border-[rgba(255,255,255,0.08)] bg-zinc-800 flex items-center justify-center text-[12px] font-bold text-[#F2F1ED] uppercase">
                            {user?.avatar_url ? (
                                <img src={user.avatar_url} alt="" className="w-full h-full object-cover" />
                            ) : (
                                user?.username?.substring(0, 2) || "U"
                            )}
                        </div>
                        <div className="flex justify-between items-center mb-1 pr-1">
                            <span className="font-bold text-[#F2F1ED]">
                                {user?.username || "user"}
                            </span>
                        </div>

                    </div>

                    {/* Title Wrapper */}
                    <div>
                        <input
                            type="text"
                            placeholder="Title"
                            value={title}
                            autoFocus
                            onChange={(e) => setTitle(e.target.value)}
                            className="w-full text-xl font-bold bg-transparent border-none placeholder:text-muted-foreground/60 focus:outline-none focus:ring-0 px-1 py-2"
                        />
                    </div>

                    {/* Body Textarea */}
                    <div>
                        <textarea
                            placeholder="Body (optional)"
                            value={body}
                            onChange={(e) => setBody(e.target.value)}
                            className="w-full text-[16px] bg-transparent border-none placeholder:text-muted-foreground/60 focus:outline-none focus:ring-0 px-1 min-h-[120px] resize-y leading-relaxed"
                        />
                    </div>

                    {/* Previews Array Layer */}
                    {images.length > 0 && (
                        <div className="pt-2 px-1 space-y-3">
                            <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-none snap-x">
                                {images.map((img, idx) => (
                                    <div key={idx} className="relative h-28 w-28 shrink-0 rounded-2xl overflow-hidden border border-border group snap-start bg-muted">
                                        <img src={img.preview} className="w-full h-full object-cover" alt="attachment preview" />
                                        <button
                                            onClick={() => handleImageRemove(idx)}
                                            className="absolute top-1.5 right-1.5 h-7 w-7 rounded-full bg-black/60 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black hover:scale-105 active:scale-95"
                                        >
                                            <X size={14} />
                                        </button>
                                    </div>
                                ))}
                                {images.length < 5 && (
                                    <button
                                        onClick={() => fileInputRef.current?.click()}
                                        className="h-28 w-28 shrink-0 rounded-2xl border-2 border-dashed border-border flex items-center justify-center text-muted-foreground hover:bg-muted/50 transition-colors snap-start hover:text-foreground active:scale-[0.98]"
                                    >
                                        <ImageIcon size={28} className="opacity-50" />
                                    </button>
                                )}
                            </div>
                            <button
                                onClick={() => {
                                    images.forEach(img => URL.revokeObjectURL(img.preview));
                                    setImages([]);
                                }}
                                className="text-[13px] text-red-500 font-semibold hover:text-red-400 transition-colors px-1"
                            >
                                Remove all images
                            </button>
                        </div>
                    )}

                    {/* Link Target Input */}
                    {showLinkInput && (
                        <div className="pt-2 px-1">
                            <div className="flex items-center gap-3 border-2 border-muted bg-muted/10 rounded-xl px-4 py-3 focus-within:border-primary/50 focus-within:bg-muted/20 transition-all">
                                <LinkIcon size={18} className="text-muted-foreground shrink-0" />
                                <input
                                    type="url"
                                    placeholder="https://..."
                                    value={linkUrl}
                                    onChange={(e) => {
                                        setLinkUrl(e.target.value);
                                        if (!e.target.value.trim()) setShowLinkInput(false);
                                    }}
                                    autoFocus
                                    className="flex-1 bg-transparent border-none text-[15px] focus:outline-none focus:ring-0 min-w-0 placeholder:text-muted-foreground/60"
                                />
                                <button
                                    onClick={() => {
                                        setLinkUrl("");
                                        setShowLinkInput(false);
                                    }}
                                    className="p-1.5 rounded-full text-muted-foreground hover:bg-muted/80 hover:text-foreground active:scale-95 transition-all"
                                >
                                    <X size={16} />
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Physical Local File Binding */}
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        accept="image/*"
                        multiple
                        className="hidden"
                    />
                </div>

                {/* Dispatch Layer */}
                <div className="px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                        <button
                            disabled={showLinkInput}
                            onClick={() => fileInputRef.current?.click()}
                            className="p-2.5 rounded-xl text-primary/80 hover:bg-primary/10 hover:text-primary transition-colors disabled:opacity-30 disabled:hover:bg-transparent"
                            title="Add Images"
                        >
                            <ImageIcon size={22} />
                        </button>
                        <button
                            disabled={images.length > 0}
                            onClick={handleAddLinkClick}
                            className="p-2.5 rounded-xl text-primary/80 hover:bg-primary/10 hover:text-primary transition-colors disabled:opacity-30 disabled:hover:bg-transparent"
                            title="Add Link"
                        >
                            <LinkIcon size={22} />
                        </button>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setOpen(false)}
                            className="px-5 py-2 bg-white/5 hover:bg-white/10 text-white font-bold rounded-xl transition-all text-sm"
                        >
                            Cancel
                        </button>
                        <button
                            disabled={isLoading || !title.trim() || (postType === "link" && !linkUrl.trim())}
                            onClick={handleSubmit}
                            className="px-8 py-2.5 bg-primary text-primary-foreground font-bold text-sm tracking-wide rounded-full hover:bg-primary/95 transition-all disabled:opacity-50 flex items-center gap-2 shadow-md hover:shadow-lg active:scale-95"
                        >
                            {isLoading ? <Loader2 size={16} className="animate-spin" /> : "Post"}
                        </button>

                    </div>
                </div>

                {/* <div className="px-4 py-3 flex items-center justify-between mt-2">
                    <div className="flex items-center gap-3 text-[#F2F1ED]/80 ml-1">
                        <button disabled={showLinkInput} onClick={() => fileInputRef.current?.click()} className="hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                            <ImageIcon size={20} strokeWidth={2} />
                        </button>
                        <button disabled={existingMedia.length > 0 || newImages.length > 0} onClick={() => setShowLinkInput(true)} className="hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                            <LinkIcon size={20} strokeWidth={2} />
                        </button>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setOpen(false)}
                            className="px-5 py-2 bg-white/5 hover:bg-white/10 text-white font-bold rounded-xl transition-all text-sm"
                        >
                            Cancel
                        </button>
                        <button
                            disabled={isLoading || !title.trim()}
                            onClick={handleSubmit}
                            className="px-6 py-2 bg-white/5 hover:bg-white/10 text-white font-bold rounded-xl transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2 text-sm"
                        >
                            {isLoading ? <Loader2 size={16} className="animate-spin" /> : "Post"}
                        </button>
                    </div>
                </div> */}
            </DialogContent>
        </Dialog>
    );
}
