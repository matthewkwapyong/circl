"use client";
import React, { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Compressor from "compressorjs";
import { apiFetchCommunity } from "@/lib/api";
import { 
    Camera, Image as ImageIcon, Lock, CreditCard, 
    MessageCircle, MessageSquare, FileText, Loader2, Save, Trash2
} from "lucide-react";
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

const ALLOWED_TAGS = [
    "Financing",
    "Lifestyle",
    "Community",
    "Wellness",
    "Travel",
    "Creativity",
    "Growth",
    "Technology",
    "Education",
    "Gaming",
    "Sports",
    "Entertainment",
    "Food",
    "Business"
];

export function CommunitySettings({ community }) {
    const router = useRouter();

    // Form State (initialized with current community details)
    const [name, setName] = useState(community.name || "");
    const [slug, setSlug] = useState(community.slug || "");
    const [description, setDescription] = useState(community.description || "");
    const [selectedTags, setSelectedTags] = useState(community.tags || []);

    const toggleTag = (tag) => {
        if (selectedTags.includes(tag)) {
            setSelectedTags(selectedTags.filter(t => t !== tag));
        } else {
            if (selectedTags.length < 5) {
                setSelectedTags([...selectedTags, tag]);
            } else {
                alert("Maximum of 5 tags allowed");
            }
        }
    };
    
    // Toggles
    const [isPrivate, setIsPrivate] = useState(community.is_private || false);
    const [isPaid, setIsPaid] = useState(community.is_paid || false);
    const [allowPosts, setAllowPosts] = useState(community.allow_posts ?? true);
    const [allowComments, setAllowComments] = useState(community.allow_comments ?? true);
    const [requireApproval, setRequireApproval] = useState(community.require_approval ?? false);

    // Files (Images)
    const [avatarFile, setAvatarFile] = useState(null);
    const [avatarPreview, setAvatarPreview] = useState(community.avatar_url || "");
    const [isCompressingAvatar, setIsCompressingAvatar] = useState(false);
    
    const [bannerFile, setBannerFile] = useState(null);
    const [bannerPreview, setBannerPreview] = useState(community.banner_url || "");
    const [isCompressingBanner, setIsCompressingBanner] = useState(false);

    const [isSaving, setIsSaving] = useState(false);
    const [saveStatus, setSaveStatus] = useState("");

    const avatarInputRef = useRef(null);
    const bannerInputRef = useRef(null);

    const handleAvatarChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setIsCompressingAvatar(true);
            new Compressor(file, {
                quality: 0.6,
                maxWidth: 400,
                maxHeight: 400,
                success(result) {
                    setAvatarFile(result);
                    setAvatarPreview(URL.createObjectURL(result));
                    setIsCompressingAvatar(false);
                },
                error(err) {
                    console.error("Avatar compression error:", err.message);
                    setIsCompressingAvatar(false);
                },
            });
        }
    };

    const handleBannerChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setIsCompressingBanner(true);
            new Compressor(file, {
                quality: 0.8,
                maxWidth: 1200,
                maxHeight: 1200,
                success(result) {
                    setBannerFile(result);
                    setBannerPreview(URL.createObjectURL(result));
                    setIsCompressingBanner(false);
                },
                error(err) {
                    console.error("Banner compression error:", err.message);
                    setIsCompressingBanner(false);
                },
            });
        }
    };

    const handleSave = async () => {
        if (!name.trim()) return;
        
        setIsSaving(true);
        setSaveStatus("");

        try {
            const formData = new FormData();
            formData.append("name", name);
            if (slug && slug !== community.slug) formData.append("slug", slug);
            if (description !== community.description) formData.append("description", description);
            
            formData.append("is_private", isPrivate.toString());
            formData.append("is_paid", isPaid.toString());
            formData.append("allow_posts", allowPosts.toString());
            formData.append("allow_comments", allowComments.toString());
            formData.append("require_approval", requireApproval.toString());

            if (avatarFile) formData.append("avatar", avatarFile);
            if (bannerFile) formData.append("banner", bannerFile);
            formData.append("tags", selectedTags.join(","));

            const res = await apiFetchCommunity(`/community/${community.id}`, {
                method: "PATCH",
                body: formData
            });
            if (!res.ok) {
                const errData = await res.json().catch(() => ({}));
                setSaveStatus(errData.message || "Failed to save settings.");
            } else {
                setSaveStatus("Settings updated successfully!");
                // Force router to refresh current route to pull new data
                if (slug && slug !== community.slug) {
                    router.push(`/c/${slug}`);
                } else {
                    router.refresh();
                }
            }
        } catch (error) {
            console.error(error);
            setSaveStatus("Network error occurred.");
        } finally {
            setIsSaving(false);
            // Clear success message after 3 seconds
            setTimeout(() => {
                setSaveStatus((prev) => prev === "Settings updated successfully!" ? "" : prev);
            }, 3000);
        }
    };

    const handleDelete = async () => {
        try {
            const res = await apiFetchCommunity(`/community/${community.id}`, {
                method: "DELETE"
            });
            if (res.ok) {
                router.push("/");
            } else {
                const errData = await res.json().catch(() => ({}));
                alert(errData.message || "Failed to delete community.");
            }
        } catch (error) {
            console.error("Delete error:", error);
            alert("Network error occurred while trying to delete.");
        }
    };

    return (
        <div className="p-0 sm:py-8 w-full max-w-4xl space-y-8 animate-in fade-in duration-300">
            {/* Header */}
            <div>
                <h2 className="text-2xl font-bold text-foreground">Community Settings</h2>
                <p className="text-muted-foreground mt-1">Manage physical appearance, access rules, and default preferences for your group.</p>
            </div>

            {/* Images */}
            <div className="space-y-4 pt-4 border-t border-border">
                <h3 className="text-lg font-semibold text-foreground">Branding</h3>
                
                <div className="flex flex-col gap-6">
                    {/* Banner */}
                    <div className="space-y-3">
                        <label className="text-sm font-medium text-foreground">Banner Image</label>
                        <input type="file" accept="image/*" className="hidden" ref={bannerInputRef} onChange={handleBannerChange} />
                        <div 
                            onClick={() => bannerInputRef.current?.click()}
                            className="relative h-32 w-full rounded-2xl border-2 border-dashed border-border bg-muted/30 overflow-hidden cursor-pointer hover:bg-muted/50 transition flex items-center justify-center group"
                        >
                            {isCompressingBanner ? (
                                <div className="flex flex-col items-center justify-center text-muted-foreground z-10">
                                    <Loader2 className="mb-2 h-8 w-8 animate-spin" />
                                    <span className="text-sm">Processing...</span>
                                </div>
                            ) : bannerPreview ? (
                                <>
                                    <img src={bannerPreview} alt="Banner" className="absolute inset-0 w-full h-full object-cover" />
                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                                        <span className="text-white text-sm font-medium flex items-center gap-2"><ImageIcon size={16}/> Change Banner</span>
                                    </div>
                                </>
                            ) : (
                                <div className="flex flex-col items-center justify-center text-muted-foreground z-10">
                                    <ImageIcon className="mb-2 h-8 w-8 opacity-50" />
                                    <span className="text-sm">Click to upload banner</span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Avatar */}
                    <div className="space-y-3">
                        <label className="text-sm font-medium text-foreground">Community Avatar</label>
                        <input type="file" accept="image/*" className="hidden" ref={avatarInputRef} onChange={handleAvatarChange} />
                        <div className="flex items-center gap-6">
                            <div 
                                onClick={() => avatarInputRef.current?.click()}
                                className="relative h-20 w-20 rounded-full border-2 border-dashed border-border bg-muted/30 overflow-hidden cursor-pointer hover:bg-muted/50 flex-shrink-0 group"
                            >
                                {isCompressingAvatar ? (
                                    <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
                                        <Loader2 className="h-8 w-8 animate-spin" />
                                    </div>
                                ) : avatarPreview ? (
                                    <>
                                        <img src={avatarPreview} alt="Avatar" className="absolute inset-0 w-full h-full object-cover" />
                                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                                            <Camera size={20} className="text-white"/>
                                        </div>
                                    </>
                                ) : (
                                    <div className="absolute inset-0 flex items-center justify-center text-muted-foreground group-hover:text-foreground transition">
                                        <Camera size={24} className="opacity-50" />
                                    </div>
                                )}
                            </div>
                            <div className="text-sm text-muted-foreground max-w-sm">
                                Recommended size: 400x400px. JPG, PNG, or WebP. Try applying an icon that stands out clearly in a circle mask!
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Core Info */}
            <div className="space-y-5 pt-8 border-t border-border">
                <h3 className="text-lg font-semibold text-foreground">Core Details</h3>
                
                <div className="space-y-4">
                    <div>
                        <label className="text-sm font-medium text-foreground mb-1.5 block">Community Name</label>
                        <input 
                            type="text" 
                            className="w-full h-11 bg-background border border-input rounded-2xl px-4 text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                            value={name} 
                            onChange={(e) => setName(e.target.value)} 
                            placeholder="e.g. Next.js Builders" 
                            maxLength={40}
                        />
                    </div>
                    <div>
                        <label className="text-sm font-medium text-foreground mb-1.5 block">Community Slug</label>
                        <div className="flex">
                            <span className="inline-flex items-center px-4 bg-muted border border-r-0 border-input rounded-l-2xl text-muted-foreground text-sm font-medium">circl.com/c/</span>
                            <input 
                                type="text" 
                                className="flex-1 w-full h-11 bg-background border border-input rounded-r-2xl px-4 text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                value={slug} 
                                onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))} 
                                placeholder="nextjs-builders" 
                                maxLength={30}
                            />
                        </div>
                    </div>
                    <div>
                        <label className="text-sm font-medium text-foreground mb-1.5 block">Description</label>
                        <textarea 
                            className="w-full bg-background border border-input rounded-2xl p-4 text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all resize-none min-h-[120px]"
                            value={description} 
                            onChange={(e) => setDescription(e.target.value)} 
                            placeholder="Describe what your community is all about..."
                            maxLength={500}
                        />
                    </div>

                    {/* Tags Section */}
                    <div className="space-y-4 pt-4 border-t border-border">
                        <label className="text-sm font-medium text-foreground">Tags</label>
                        <p className="text-xs text-muted-foreground -mt-3">Select up to 5 tags that describe your community.</p>
                        <div className="flex flex-wrap gap-2">
                            {ALLOWED_TAGS.map((tag) => {
                                const isSelected = selectedTags.includes(tag);
                                return (
                                    <button
                                        key={tag}
                                        type="button"
                                        onClick={() => toggleTag(tag)}
                                        className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer select-none ${
                                            isSelected
                                                ? "bg-primary text-primary-foreground border-primary"
                                                : "bg-background text-foreground/75 border-border hover:border-primary/50"
                                        }`}
                                    >
                                        {tag}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>

            {/* Privacy & Payment Overrides */}
            <div className="space-y-5 pt-8 border-t border-border">
                <h3 className="text-lg font-semibold text-foreground">Access Model</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <label className={"flex items-center justify-between p-4 border rounded-2xl cursor-pointer transition " + (isPrivate ? "bg-primary/5 border-primary" : "bg-card border-border hover:bg-muted/30")}>
                        <div className="flex items-center gap-3">
                            <div className={"h-10 w-10 rounded-full flex items-center justify-center " + (isPrivate ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground")}>
                                <Lock size={18} />
                            </div>
                            <div>
                                <div className="font-semibold text-foreground text-sm">Private Community</div>
                                <div className="text-xs text-muted-foreground mt-0.5">Hidden from public directories</div>
                            </div>
                        </div>
                        <input type="checkbox" checked={isPrivate} onChange={() => setIsPrivate(!isPrivate)} className="h-5 w-5 rounded border-input text-primary focus:ring-primary accent-primary" />
                    </label>

                    <label className={"flex items-center justify-between p-4 border rounded-2xl cursor-pointer transition " + (isPaid ? "bg-primary/5 border-primary" : "bg-card border-border hover:bg-muted/30")}>
                        <div className="flex items-center gap-3">
                            <div className={"h-10 w-10 rounded-full flex items-center justify-center " + (isPaid ? "bg-green-500/20 text-green-600" : "bg-muted text-muted-foreground")}>
                                <CreditCard size={18} />
                            </div>
                            <div>
                                <div className="font-semibold text-foreground text-sm">Paid Access</div>
                                <div className="text-xs text-muted-foreground mt-0.5">Require subscription to join</div>
                            </div>
                        </div>
                        <input type="checkbox" checked={isPaid} onChange={() => setIsPaid(!isPaid)} className="h-5 w-5 rounded border-input text-primary focus:ring-primary accent-primary" />
                    </label>
                </div>
            </div>

            {/* Interaction Settings */}
            <div className="space-y-5 pt-8 border-t border-border">
                <h3 className="text-lg font-semibold text-foreground">Features & Permissions</h3>
                <div className="border border-border rounded-2xl bg-card overflow-hidden divide-y divide-border/50">
                    <label className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/20 transition">
                        <div className="flex items-center gap-3">
                            <FileText className="text-muted-foreground" size={20} />
                            <div><div className="font-medium text-sm text-foreground">Allow Posts</div><div className="text-xs text-muted-foreground">Members can create rich text posts</div></div>
                        </div>
                        <input type="checkbox" checked={allowPosts} onChange={() => setAllowPosts(!allowPosts)} className="h-5 w-5 rounded border-input text-primary focus:ring-primary accent-primary" />
                    </label>
                    <label className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/20 transition">
                        <div className="flex items-center gap-3">
                            <MessageSquare className="text-muted-foreground" size={20} />
                            <div><div className="font-medium text-sm text-foreground">Allow Comments</div><div className="text-xs text-muted-foreground">Members can comment on posts</div></div>
                        </div>
                        <input type="checkbox" checked={allowComments} onChange={() => setAllowComments(!allowComments)} className="h-5 w-5 rounded border-input text-primary focus:ring-primary accent-primary" />
                    </label>
                    <label className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/20 transition">
                        <div className="flex items-center gap-3">
                            <Lock className="text-muted-foreground" size={20} />
                            <div><div className="font-medium text-sm text-foreground">Require Approval</div><div className="text-xs text-muted-foreground">Admins must approve new members</div></div>
                        </div>
                        <input type="checkbox" checked={requireApproval} onChange={() => setRequireApproval(!requireApproval)} className="h-5 w-5 rounded border-input text-primary focus:ring-primary accent-primary" />
                    </label>
                </div>
            </div>

            {/* Save Button */}
            <div className="pt-10 pb-20 flex flex-col sm:flex-row items-center justify-end gap-4 border-t border-border">
                {saveStatus && (
                    <span className={`text-sm font-medium ${saveStatus.includes("error") || saveStatus.includes("Failed") ? "text-red-500" : "text-green-500"}`}>
                        {saveStatus}
                    </span>
                )}
                <button 
                    onClick={handleSave} 
                    disabled={isSaving || !name.trim()}
                    className="w-full sm:w-auto px-8 py-3 bg-primary text-primary-foreground font-semibold flex items-center justify-center gap-2 rounded-lg hover:bg-primary/90 transition-colors shadow-sm disabled:opacity-50"
                >
                    {isSaving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                    Save Changes
                </button>
            </div>

            {/* Danger Zone */}
            <div className="pt-8 pb-10 border-t border-border mt-12">
                <h3 className="text-lg font-semibold text-red-500 flex items-center gap-2">
                    <Trash2 size={20} /> Danger Zone
                </h3>
                <div className="mt-4 p-5 border border-red-500/20 bg-red-500/5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h4 className="font-medium text-foreground">Delete Community</h4>
                        <p className="text-sm text-muted-foreground mt-1">
                            Permanently remove this community and all of its contents. This action cannot be reversed.
                        </p>
                    </div>
                    <AlertDialog>
                        <AlertDialogTrigger asChild>
                            <button className="shrink-0 w-full sm:w-auto px-6 py-2.5 bg-red-500 hover:bg-red-600 text-white font-medium rounded-lg transition-colors shadow-sm">
                                Delete Community
                            </button>
                        </AlertDialogTrigger>
                        <AlertDialogContent className="border-border">
                            <AlertDialogHeader>
                                <AlertDialogTitle>Are you really sure?</AlertDialogTitle>
                                <AlertDialogDescription>
                                    This cant be undone. This will permanently delete your community and all associated data.
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={handleDelete} className="bg-red-500 hover:bg-red-600 text-white">
                                    Delete Community
                                </AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                </div>
            </div>
        </div>
    );
}
