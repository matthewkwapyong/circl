"use client";

import React, { useState, useRef, useEffect } from "react";
import { Loader2, Image as ImageIcon, Link as LinkIcon, X } from "lucide-react";
import { toast } from "sonner";
import { apiFetchCommunity } from "@/lib/api";
import { useCommunityStore } from "@/store/communityStore";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

export function UpdatePostDialog({ post, open, setOpen, onSuccess }) {
    const updatePost = useCommunityStore(state => state.updatePost);
    const community = useCommunityStore(state => state.community);
    
    // Core state initialized from post
    const [title, setTitle] = useState(post.title || "");
    const [body, setBody] = useState(post.body || "");
    const [linkUrl, setLinkUrl] = useState(post.link_url || "");
    
    // Media management
    const [existingMedia, setExistingMedia] = useState(post.media || []);
    const [newImages, setNewImages] = useState([]); // Array of { file, preview }
    
    // UI state
    const [showLinkInput, setShowLinkInput] = useState(!!post.link_url);
    const [isLoading, setIsLoading] = useState(false);
    
    const fileInputRef = useRef(null);

    // Sync state if post changes while dialog is potentially reused
    useEffect(() => {
        if (open) {
            setTitle(post.title || "");
            setBody(post.body || "");
            setLinkUrl(post.link_url || "");
            setExistingMedia(post.media || []);
            setNewImages([]);
            setShowLinkInput(!!post.link_url);
        }
    }, [open, post]);

    let postType = post.post_type || "text";
    // For update, we might allow changing type if images are cleared and link added, etc.
    // But usually, we preserve the original type logic.
    if (newImages.length > 0 || existingMedia.length > 0) {
        postType = "image";
    } else if (linkUrl.trim()) {
        postType = "link";
    } else {
        postType = "text";
    }

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files.length > 0) {
            const files = Array.from(e.target.files);
            const combinedCount = existingMedia.length + newImages.length;
            
            setNewImages(prev => {
                const updated = [...prev];
                for (let file of files) {
                    if (updated.length + existingMedia.length < 5) {
                        updated.push({ file, preview: URL.createObjectURL(file) });
                    }
                }
                return updated;
            });
            
            setLinkUrl("");
            setShowLinkInput(false);
        }
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    const handleNewImageRemove = (index) => {
        setNewImages(prev => {
            const updated = [...prev];
            URL.revokeObjectURL(updated[index].preview);
            updated.splice(index, 1);
            return updated;
        });
    };

    const handleExistingMediaRemove = (id) => {
        setExistingMedia(prev => prev.filter(m => m.id !== id));
    };

    const handleSubmit = async () => {
        if (!title.trim()) {
            toast.error("Validation Error", { description: "You must provide a title." });
            return;
        }

        setIsLoading(true);
        try {
            const formData = new FormData();
            formData.append("title", title);
            formData.append("body", body);
            formData.append("link_url", linkUrl);
            formData.append("post_type", postType);
            
            // Send existing media IDs to keep
            existingMedia.forEach(m => {
                formData.append("existing_media", m.id);
            });
            
            // Send new images
            newImages.forEach(imgObj => {
                formData.append("new_images", imgObj.file);
            });

            // Using plural 'posts' as per standard convention, but easy to toggle if singular is required
            const slug = community?.slug || post.slug;
            const res = await apiFetchCommunity(`/community/posts/${slug}/${post.id}`, {
                method: "PATCH", // Using PATCH for partial update logic
                body: formData
            });

            if (res.ok) {
                const updatedPost = await res.json();
                updatePost(post.id, updatedPost);

                toast.success("Post Updated", { description: "Changes saved successfully." });
                setOpen(false);
                if (onSuccess) onSuccess(updatedPost);
            } else {
                const errData = await res.json().catch(() => ({}));
                toast.error("Update Failed", { description: errData.message || "Could not save changes." });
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
            if (!val && !isLoading) setOpen(false);
        }}>
            <DialogContent className="sm:max-w-xl p-0 overflow-hidden border border-white/10 rounded-2xl bg-card shadow-2xl shadow-black/50">
                <DialogHeader className="px-6 pt-6 pb-2 text-left">
                    <DialogTitle className="text-[22px] font-bold tracking-tight">Edit Post</DialogTitle>
                </DialogHeader>

                <div className="px-6 py-4 space-y-4 max-h-[65vh] overflow-y-auto">
                    <div>
                        <input 
                            type="text"
                            placeholder="Title"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="w-full text-xl font-bold bg-transparent border-none placeholder:text-muted-foreground/60 focus:outline-none focus:ring-0 px-1 py-2"
                        />
                    </div>

                    <div>
                        <textarea
                            placeholder="Body (optional)"
                            value={body}
                            onChange={(e) => setBody(e.target.value)}
                            className="w-full text-[16px] bg-transparent border-none placeholder:text-muted-foreground/60 focus:outline-none focus:ring-0 px-1 min-h-[120px] resize-y leading-relaxed"
                        />
                    </div>

                    {/* Media Combined Display */}
                    {(existingMedia.length > 0 || newImages.length > 0) && (
                        <div className="pt-2 px-1 space-y-3">
                            <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-none snap-x">
                                {existingMedia.map((img) => (
                                    <div key={img.id} className="relative h-28 w-28 shrink-0 rounded-2xl overflow-hidden border border-border group snap-start bg-muted">
                                        <img src={img.url} className="w-full h-full object-cover" alt="existing attachment" />
                                        <button 
                                            onClick={() => handleExistingMediaRemove(img.id)}
                                            className="absolute top-1.5 right-1.5 h-7 w-7 rounded-full bg-black/60 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black"
                                        >
                                            <X size={14} />
                                        </button>
                                    </div>
                                ))}
                                {newImages.map((img, idx) => (
                                    <div key={idx} className="relative h-28 w-28 shrink-0 rounded-2xl overflow-hidden border border-border group snap-start bg-muted">
                                        <img src={img.preview} className="w-full h-full object-cover" alt="new attachment" />
                                        <button 
                                            onClick={() => handleNewImageRemove(idx)}
                                            className="absolute top-1.5 right-1.5 h-7 w-7 rounded-full bg-black/60 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black"
                                        >
                                            <X size={14} />
                                        </button>
                                    </div>
                                ))}
                                {(existingMedia.length + newImages.length < 5) && (
                                    <button 
                                        onClick={() => fileInputRef.current?.click()}
                                        className="h-28 w-28 shrink-0 rounded-2xl border-2 border-dashed border-border flex items-center justify-center text-muted-foreground hover:bg-muted/50 transition-colors"
                                    >
                                        <ImageIcon size={28} className="opacity-50" />
                                    </button>
                                )}
                            </div>
                        </div>
                    )}

                    {showLinkInput && (
                        <div className="pt-2 px-1">
                            <div className="flex items-center gap-3 border-2 border-muted bg-muted/10 rounded-xl px-4 py-3">
                                <LinkIcon size={18} className="text-muted-foreground" />
                                <input 
                                    type="url"
                                    placeholder="https://..."
                                    value={linkUrl}
                                    onChange={(e) => setLinkUrl(e.target.value)}
                                    className="flex-1 bg-transparent border-none text-[15px] focus:outline-none"
                                />
                                <button onClick={() => { setLinkUrl(""); setShowLinkInput(false); }}>
                                    <X size={16} />
                                </button>
                            </div>
                        </div>
                    )}

                    <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" multiple className="hidden" />
                </div>

                <div className="px-6 py-4 bg-muted/20 border-t border-border flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                        <button disabled={showLinkInput} onClick={() => fileInputRef.current?.click()} className="p-2.5 text-primary hover:bg-primary/10 rounded-xl">
                            <ImageIcon size={22} />
                        </button>
                        <button disabled={existingMedia.length > 0 || newImages.length > 0} onClick={() => setShowLinkInput(true)} className="p-2.5 text-primary hover:bg-primary/10 rounded-xl">
                            <LinkIcon size={22} />
                        </button>
                    </div>

                    <button 
                        disabled={isLoading || !title.trim()}
                        onClick={handleSubmit}
                        className="px-8 py-2.5 bg-primary text-primary-foreground font-bold rounded-full hover:bg-primary/95 transition-all flex items-center gap-2"
                    >
                        {isLoading ? <Loader2 size={16} className="animate-spin" /> : "Save Changes"}
                    </button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
