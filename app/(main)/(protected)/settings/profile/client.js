"use client";

import React, { useEffect, useState, useRef } from "react";
import { apiFetch } from "@/lib/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Loader2, Camera, Trash2, Pencil } from "lucide-react";
import { toast } from "sonner";

export default function ProfileClient() {
    const [profile, setProfile] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [isUploadingImage, setIsUploadingImage] = useState(false);
    const [isDeletingImage, setIsDeletingImage] = useState(false);
    const [previewImage, setPreviewImage] = useState(null);
    const [selectedFile, setSelectedFile] = useState(null);
    const [imageTimestamp, setImageTimestamp] = useState(() => Date.now());

    // Form state
    const [formData, setFormData] = useState({
        firstname: "",
        lastname: "",
        username: "",
    });

    const fileInputRef = useRef(null);

    const loadProfile = async () => {
        try {
            const res = await apiFetch("/user", { method: "GET" });
            if (res.ok) {
                const data = await res.json();
                setProfile(data);
                setFormData({
                    firstname: data.firstname || "",
                    lastname: data.lastname || "",
                    username: data.username || "",
                });
            } else {
                const errData = await res.json();
                toast.error(errData.message || "Failed to load profile");
            }
        } catch (err) {
            toast.error("Failed to fetch profile");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadProfile();
    }, []);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            const res = await apiFetch("/user", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    firstname: formData.firstname || null,
                    lastname: formData.lastname || null,
                    username: formData.username || null,
                })
            });

            if (res.ok) {
                const data = await res.json();
                setProfile(data);
                toast.success("Profile updated successfully");
            } else {
                const errData = await res.json();
                if (errData.error === "USERNAME_TAKEN") {
                    toast.error("That username is already taken");
                } else {
                    toast.error(errData.message || "Failed to update profile");
                }
            }
        } catch (err) {
            toast.error("An error occurred while updating profile");
        } finally {
            setIsSaving(false);
        }
    };

    const handleImageChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setSelectedFile(file);
        setPreviewImage(URL.createObjectURL(file));
    };

    const handleUploadImage = async () => {
        if (!selectedFile) return;

        setIsUploadingImage(true);
        const uploadData = new FormData();
        uploadData.append("image", selectedFile);

        try {
            const res = await apiFetch("/user/picture", {
                method: "POST",
                body: uploadData,
            });

            if (res.ok) {
                toast.success("Profile picture updated");
                setPreviewImage(null);
                setSelectedFile(null);
                setImageTimestamp(Date.now());
                await loadProfile();
            } else {
                toast.error("Failed to upload profile picture");
            }
        } catch (err) {
            console.error(err)
            toast.error("An error occurred while uploading picture");
        } finally {
            setIsUploadingImage(false);
            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }
        }
    };

    const cancelImageSelection = () => {
        setPreviewImage(null);
        setSelectedFile(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const handleDeleteImage = async () => {
        if (!confirm("Are you sure you want to remove your profile picture?")) return;

        setIsDeletingImage(true);
        try {
            const res = await apiFetch("/user/picture", {
                method: "DELETE",
            });

            if (res.ok) {
                toast.success("Profile picture removed");
                setImageTimestamp(Date.now());
                await loadProfile();
            } else {
                toast.error("Failed to remove profile picture");
            }
        } catch (err) {
            toast.error("An error occurred while removing picture");
        } finally {
            setIsDeletingImage(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex justify-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        );
    }

    if (!profile) {
        return <div className="text-center text-muted-foreground">Profile not found.</div>;
    }

    const profilePicUrl = profile.has_profile_picture
        ? `https://pub-b4125e9bb502433a832d463d7a6f5ac9.r2.dev/profiles/${profile.id}`
        : null;

    // Note: since profile pic URL might be cached aggressively by the browser, 
    // a common trick is to append a timestamp. We keep it in state so it only changes on upload.
    const displayPicUrl = profilePicUrl ? `${profilePicUrl}?t=${imageTimestamp}` : null;

    return (
        <form onSubmit={handleSave} className="space-y-8 max-w-2xl w-full pb-12">
            <div>
                <h3 className="text-lg font-medium text-white">Profile</h3>
                <p className="text-sm text-muted-foreground mt-1">
                    This is how others will see you on the site.
                </p>
            </div>
            
            <div className="h-px bg-white/10 w-full" />

            {/* Avatar */}
            <div className="space-y-3">
                <label className="text-[14px] font-medium text-white block">Avatar</label>
                <div className="flex items-center gap-6">
                    <Avatar className="h-24 w-24 ring-1 ring-white/10">
                        <AvatarImage src={previewImage || displayPicUrl || undefined} alt={profile.username || "Profile"} className="object-cover" />
                        <AvatarFallback className="text-3xl bg-[#1c1c1c] text-white">
                            {profile.firstname?.charAt(0) || profile.email?.charAt(0).toUpperCase()}
                        </AvatarFallback>
                    </Avatar>
                    
                    <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="rounded-md border border-white/10 bg-transparent px-3 py-1.5 text-sm font-medium hover:bg-white/5 transition-colors text-white"
                    >
                        Change Picture
                    </button>
                    
                    <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        ref={fileInputRef}
                        onChange={handleImageChange}
                    />
                </div>
                
                {/* Temporary Save/Cancel buttons when an image is chosen but not uploaded yet */}
                {previewImage && (
                    <div className="flex items-center gap-2 mt-2">
                        <button
                            type="button"
                            onClick={handleUploadImage}
                            disabled={isUploadingImage}
                            className="rounded-md bg-white px-3 py-1.5 text-xs font-medium text-black hover:bg-white/90 disabled:opacity-50 transition-colors inline-flex items-center"
                        >
                            {isUploadingImage && <Loader2 className="mr-2 h-3 w-3 animate-spin" />}
                            Save Image
                        </button>
                        <button
                            type="button"
                            onClick={cancelImageSelection}
                            disabled={isUploadingImage}
                            className="rounded-md px-3 py-1.5 text-xs text-muted-foreground hover:text-white transition-colors"
                        >
                            Cancel
                        </button>
                    </div>
                )}
            </div>

            {/* Username */}
            <div className="space-y-2">
                <label className="text-[14px] font-medium text-white block">Username</label>
                <input
                    id="username"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    placeholder="jane_doe"
                    className="w-full rounded-md border border-white/10 bg-[#0f0f0f] px-3 py-2 text-sm text-white focus:border-white/20 focus:outline-none"
                />
                <p className="text-[13px] text-muted-foreground">
                    This is your public display name. It can be your real name or a pseudonym.
                </p>
            </div>

            {/* First Name */}
            <div className="space-y-2">
                <label className="text-[14px] font-medium text-white block">First Name</label>
                <input
                    id="firstname"
                    name="firstname"
                    value={formData.firstname}
                    onChange={handleChange}
                    placeholder="First Name"
                    className="w-full rounded-md border border-white/10 bg-[#0f0f0f] px-3 py-2 text-sm text-white focus:border-white/20 focus:outline-none"
                />
            </div>
            
            {/* Last Name */}
            <div className="space-y-2">
                <label className="text-[14px] font-medium text-white block">Last Name</label>
                <input
                    id="lastname"
                    name="lastname"
                    value={formData.lastname}
                    onChange={handleChange}
                    placeholder="Last Name"
                    className="w-full rounded-md border border-white/10 bg-[#0f0f0f] px-3 py-2 text-sm text-white focus:border-white/20 focus:outline-none"
                />
            </div>

            {/* Email */}
            <div className="space-y-2">
                <label className="text-[14px] font-medium text-white block">Email</label>
                <input
                    id="email"
                    name="email"
                    value={profile.email}
                    disabled
                    className="w-full rounded-md border border-white/5 bg-[#0f0f0f]/50 px-3 py-2 text-sm text-white/50 focus:outline-none cursor-not-allowed"
                />
                <p className="text-[13px] text-muted-foreground">
                    You can manage verified email addresses in your email settings.
                </p>
            </div>
            
            <button
                type="submit"
                disabled={isSaving}
                className="rounded-md bg-white px-4 py-2 text-sm font-medium text-black hover:bg-white/90 transition-colors disabled:opacity-50 inline-flex items-center"
            >
                {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Update Profile
            </button>
        </form>
    );
}
