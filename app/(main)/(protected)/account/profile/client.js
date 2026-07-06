"use client";

import React, { useEffect, useState, useRef } from "react";
import { apiFetch } from "@/lib/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Loader2, Camera, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function ProfileClient() {
    const [profile, setProfile] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [isUploadingImage, setIsUploadingImage] = useState(false);
    const [isDeletingImage, setIsDeletingImage] = useState(false);
    const [previewImage, setPreviewImage] = useState(null);
    const [selectedFile, setSelectedFile] = useState(null);
    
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
    // a common trick is to append a timestamp.
    const displayPicUrl = profilePicUrl ? `${profilePicUrl}?t=${new Date().getTime()}` : null;

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Profile Picture</CardTitle>
                    <CardDescription>Update your avatar</CardDescription>
                </CardHeader>
                <CardContent className="flex items-center gap-6">
                    <Avatar className="w-24 h-24">
                        <AvatarImage src={previewImage || displayPicUrl || ""} alt={profile.username || "Profile"} className="object-cover" />
                        <AvatarFallback className="text-2xl">
                            {profile.firstname?.charAt(0) || profile.email?.charAt(0).toUpperCase()}
                        </AvatarFallback>
                    </Avatar>
                    
                    <div className="flex flex-col gap-3">
                        <input 
                            type="file" 
                            accept="image/*"
                            className="hidden" 
                            ref={fileInputRef}
                            onChange={handleImageChange}
                        />
                        {previewImage ? (
                            <>
                                <Button 
                                    onClick={handleUploadImage}
                                    disabled={isUploadingImage}
                                >
                                    {isUploadingImage && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    Save Picture
                                </Button>
                                <Button 
                                    variant="outline"
                                    onClick={cancelImageSelection}
                                    disabled={isUploadingImage}
                                >
                                    Cancel
                                </Button>
                            </>
                        ) : (
                            <>
                                <Button 
                                    variant="secondary" 
                                    onClick={() => fileInputRef.current?.click()}
                                    disabled={isUploadingImage}
                                >
                                    <Camera className="mr-2 h-4 w-4" />
                                    Change Picture
                                </Button>
                                
                                {profile.has_profile_picture && (
                                    <Button 
                                        variant="destructive" 
                                        size="sm" 
                                        onClick={handleDeleteImage}
                                        disabled={isDeletingImage}
                                    >
                                        {isDeletingImage ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Trash2 className="mr-2 h-4 w-4" />}
                                        Remove
                                    </Button>
                                )}
                            </>
                        )}
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Personal Information</CardTitle>
                    <CardDescription>Update your personal details here.</CardDescription>
                </CardHeader>
                <form onSubmit={handleSave}>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="firstname">First Name</Label>
                                <Input 
                                    id="firstname" 
                                    name="firstname" 
                                    value={formData.firstname} 
                                    onChange={handleChange} 
                                    placeholder="Jane" 
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="lastname">Last Name</Label>
                                <Input 
                                    id="lastname" 
                                    name="lastname" 
                                    value={formData.lastname} 
                                    onChange={handleChange} 
                                    placeholder="Doe" 
                                />
                            </div>
                        </div>
                        
                        <div className="space-y-2">
                            <Label htmlFor="username">Username</Label>
                            <Input 
                                id="username" 
                                name="username" 
                                value={formData.username} 
                                onChange={handleChange} 
                                placeholder="jane_doe" 
                            />
                        </div>
                        
                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input 
                                id="email" 
                                name="email" 
                                value={profile.email} 
                                disabled 
                                className="bg-muted/50"
                            />
                            <p className="text-xs text-muted-foreground">Email address cannot be changed here.</p>
                        </div>
                    </CardContent>
                    <CardFooter className="justify-end">
                        <Button type="submit" disabled={isSaving}>
                            {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Save Changes
                        </Button>
                    </CardFooter>
                </form>
            </Card>
        </div>
    );
}
