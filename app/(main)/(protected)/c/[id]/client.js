"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Lock, Globe, Users, ArrowLeft, Image as ImageIcon, MessageSquare, Loader2, MoreVertical, LogOut } from "lucide-react";
import { format } from "date-fns";
import { CommunitySettings } from "../components/CommunitySettings";
import { Members } from "../components/Members";
import { CreatePostDialog } from "../components/CreatePostDialog";
import { PostCard } from "../components/PostCard";
import { CommunityCuratorsWidget } from "../components/CommunityCuratorsWidget";
import { SubscriptionDialog } from "../components/SubscriptionDialog";
import { apiFetchCommunity, apiFetchSubscription } from "@/lib/api";
import { toast } from "sonner";
import { useCommunityStore } from "@/store/communityStore";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function CommunityClientProfile({ initialCommunity, isMember }) {
    const router = useRouter();
    const hydrateCommunity = useCommunityStore(state => state.hydrateCommunity);
    const storeCommunity = useCommunityStore(state => state.community);

    useEffect(() => {
        if (initialCommunity) hydrateCommunity(initialCommunity);
    }, [initialCommunity, hydrateCommunity]);

    const community = storeCommunity || initialCommunity;
    const posts = useCommunityStore(state => state.posts);
    const fetchInitialPosts = useCommunityStore(state => state.fetchInitialPosts);
    const isFetchingPosts = useCommunityStore(state => state.isFetchingPosts);

    const [activeTab, setActiveTab] = useState("posts");

    useEffect(() => {
        fetchInitialPosts(community.id);
    }, []);
    // useEffect(() => {
    //     if (community && activeTab === "posts") {
    //         if (posts.length === 0 && !isFetchingPosts) {
    //             fetchInitialPosts(community.id);
    //         }
    //     }
    // }, [community, activeTab, fetchInitialPosts, posts.length, isFetchingPosts]);

    const [isJoining, setIsJoining] = useState(false);
    const [isLeaving, setIsLeaving] = useState(false);
    const [isPreparingLeave, setIsPreparingLeave] = useState(false);
    const [leaveSubscriptionEnd, setLeaveSubscriptionEnd] = useState(null);
    const [showLeaveDialog, setShowLeaveDialog] = useState(false);
    const [showSubscriptionModal, setShowSubscriptionModal] = useState(false);
    const [subscriptionPlan, setSubscriptionPlan] = useState(null);

    const isOwner = community?.role === "owner";

    const handleJoin = async () => {
        setIsJoining(true);
        try {
            if (community.is_paid) {
                const planRes = await apiFetchSubscription(`/plan/${community.id}/plan`, {
                    method: "GET"
                });
                if (planRes.ok) {
                    const planData = await planRes.json();
                    setSubscriptionPlan(planData);
                    setShowSubscriptionModal(true);
                } else {
                    toast.error("Plan Unavailable", { description: "Could not fetch the subscription plan for this community." });
                }
                return;
            }

            const res = await apiFetchCommunity(`/community/${community.id}/join`, {
                method: "POST"
            });

            if (res.status === 404) {
                toast.error("Access Denied", {
                    description: "The requested community could not be found."
                });
            } else if (res.status === 409) {
                toast.info("Already Joined", {
                    description: "You are already an active member of this community."
                });
            } else if (res.status === 202) {
                toast.success("Request Sent", {
                    description: "Your request has been delivered to the community administrators. You'll be notified upon approval."
                });
            } else if (res.ok) {
                toast.success("Welcome to the Community!", {
                    description: "You have successfully joined. You can now engage with posts and members."
                });
                router.refresh(); // Refresh page data to show internal tab sections
            } else {
                const errData = await res.json().catch(() => ({}));
                toast.error("Action Failed", {
                    description: errData.message || "An unexpected error occurred while trying to join."
                });
            }
        } catch (err) {
            console.error("Join error:", err);
            toast.error("Network Error", {
                description: "Failed to communicate with our servers. Please check your connection."
            });
        } finally {
            setIsJoining(false);
        }
    };

    const handlePrepareLeave = async () => {
        if (community.is_paid) {
            setIsPreparingLeave(true);
            try {
                const res = await apiFetchSubscription('/subscription/my', { method: 'GET' });
                if (res.ok) {
                    const subs = await res.json();
                    const activeSub = subs.find(s => s.community_id === community.id && s.status === 'active');
                    if (activeSub && activeSub.current_period_end) {
                        setLeaveSubscriptionEnd(activeSub.current_period_end);
                    }
                }
            } catch (err) {
                console.error("Failed to fetch subscription for leave:", err);
            } finally {
                setIsPreparingLeave(false);
                setShowLeaveDialog(true);
            }
        } else {
            setShowLeaveDialog(true);
        }
    };

    const handleLeave = async () => {
        setIsLeaving(true);
        setShowLeaveDialog(false);
        try {
            const res = await apiFetchCommunity(`/community/${community.id}/leave`, {
                method: "POST"
            });

            if (res.status === 403) {
                toast.error("Action Denied", { description: "You are the owner and can't leave." });
            } else if (res.ok) {
                const data = await res.json().catch(() => ({}));
                toast.success("Left successfully", { description: data.message || "You are no longer a member of this community." });
                router.refresh(); // Flip isMember state back to false
            } else {
                const errData = await res.json().catch(() => ({}));
                toast.error("Action Failed", { description: errData.message || "Failed to leave community." });
            }
        } catch (err) {
            console.error("Leave error:", err);
            toast.error("Network Error", { description: "Failed to communicate with our servers." });
        } finally {
            setIsLeaving(false);
        }
    };

    return (
        <div className="w-full min-h-screen bg-background">
            {/* Banner Section */}
            <div className="relative h-28 md:h-32 w-full bg-[#111111] overflow-hidden group border-b border-white/5">
                {community?.banner_url ? (
                    <img src={community.banner_url} alt="Banner" className="w-full h-full object-cover" />
                ) : (
                    <div className="absolute inset-0 bg-gradient-to-tr from-[#1c1c1c] to-[#2a2a2a] flex items-center justify-center">
                        <ImageIcon className="text-white/10 h-10 w-10" />
                    </div>
                )}
                {/* Mobile Back Button */}
                <div className="absolute top-4 left-4 md:hidden">
                    <button onClick={() => router.back()} className="h-10 w-10 bg-black/40 backdrop-blur rounded-full flex items-center justify-center text-white hover:bg-black/60 transition shadow-sm">
                        <ArrowLeft size={20} />
                    </button>
                </div>
            </div>

            {/* Profile Content */}
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative">
                <div className="flex justify-between items-start pt-2">

                    <div className="flex gap-4">
                        {/* Avatar */}
                        <div className="h-[68px] w-[68px] rounded-full border-[3px] border-background bg-[#111111] flex items-center justify-center overflow-hidden z-20 shadow-sm relative -mt-8 shrink-0">
                            {community?.avatar_url ? (
                                <img src={community.avatar_url} alt={community.name} className="w-full h-full object-cover" />
                            ) : (
                                <span className="text-2xl font-bold text-white/30 uppercase">{community.name?.charAt(0)}</span>
                            )}
                        </div>

                        {/* Info Strings */}
                        <div className="flex flex-col pt-1">
                            <h1 className="text-[19px] font-bold text-white tracking-tight leading-none">{community.name}</h1>
                            <div className="flex items-center gap-1.5 text-[13px] text-white/50 mt-1.5">
                                <span>{(community.member_count || 0).toLocaleString()} members</span>
                                {community.description && (
                                    <>
                                        <span className="opacity-30 text-[10px]">•</span>
                                        <span className="truncate max-w-[200px] sm:max-w-[400px] text-white/40">{community.description}</span>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Interaction Buttons Map */}
                    <div className="shrink-0 flex items-center justify-end z-30 pt-0.5">
                        {!isMember ? (
                            <>
                                {community.pending_approval ? (
                                    <button disabled className="px-4 py-1.5 bg-white/5 text-white/40 text-sm font-medium rounded-lg cursor-not-allowed border border-white/10 transition-all shadow-sm">
                                        Pending
                                    </button>
                                ) : (
                                    <button
                                        onClick={handleJoin}
                                        disabled={isJoining}
                                        className="px-5 py-1.5 border border-white/20 bg-white/5 hover:bg-white/10 text-white/90 text-[13px] font-medium rounded-md transition-colors shadow-sm active:scale-[0.98] disabled:opacity-50"
                                    >
                                        {isJoining ? (
                                            <Loader2 size={16} className="animate-spin" />
                                        ) : (community.settings?.require_approval || community.is_private) ? (
                                            "Request to Join"
                                        ) : (
                                            "Join"
                                        )}
                                    </button>
                                )}
                            </>
                        ) : (
                            <>
                                <AlertDialog open={showLeaveDialog} onOpenChange={setShowLeaveDialog}>
                                    <AlertDialogContent>
                                        <AlertDialogHeader>
                                            <AlertDialogTitle>Leave Community</AlertDialogTitle>
                                            <AlertDialogDescription>
                                                {community.is_paid && leaveSubscriptionEnd ? (
                                                    <>
                                                        You will immediately lose access and your
                                                        subscription will be cancelled with no refund.
                                                    </>
                                                ) : (
                                                    "Are you absolutely sure you want to leave this community? You will lose access to member conversations and private posts."
                                                )}
                                            </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                            <AlertDialogCancel asChild>
                                                <button
                                                    onClick={() => setShowLeaveDialog(false)}
                                                    className=""
                                                    disabled={isLeaving}
                                                >
                                                    Cancel
                                                </button>
                                            </AlertDialogCancel>

                                            <AlertDialogAction
                                                onClick={handleLeave}
                                                disabled={isLeaving}
                                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                            >
                                                {isLeaving ? <Loader2 size={16} className="animate-spin mr-2" /> : null}
                                                Leave and forfeit subscription   
                                            </AlertDialogAction>
                                        </AlertDialogFooter>
                                    </AlertDialogContent>
                                </AlertDialog>

                                {/* Joined Minimal Container aligned with screenshot styling */}
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <button className="px-5 py-1.5 border border-white/20 bg-white/5 hover:bg-white/10 text-white/80 hover:text-white text-[13px] font-medium rounded-md transition-colors outline-none focus:ring-1 focus:ring-white/20 flex items-center gap-2">
                                            {isLeaving ? <Loader2 size={14} className="animate-spin" /> : "Joined"}
                                        </button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end" className="w-48 border-white/10 bg-[#1c1c1c] rounded-xl">
                                        <DropdownMenuItem className="text-red-400 focus:bg-red-500/10 focus:text-red-300 font-medium cursor-pointer py-2 rounded-lg" onSelect={(e) => { e.preventDefault(); handlePrepareLeave(); }}>
                                            {isPreparingLeave ? <Loader2 size={16} className="mr-2 animate-spin" /> : <LogOut size={16} className="mr-2" />} Leave Community
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </>
                        )}
                    </div>
                </div>

                {/* Unified Layout Grid */}
                <div className="mt-10 grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-8 items-start">

                    {/* Left Column (Main Stage) */}
                    <div className="flex flex-col min-w-0">
                        {/* Tabs Row (Strictly aligned to left map wrapper) */}
                        <div className="flex border-b border-border overflow-x-auto mb-6">
                            <button onClick={() => setActiveTab("posts")} className={`px-4 py-3 border-b-2 font-medium text-sm transition select-none whitespace-nowrap ${activeTab === "posts" ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"}`}>Feed</button>
                            <button onClick={() => setActiveTab("about")} className={`px-4 py-3 border-b-2 font-medium text-sm transition select-none whitespace-nowrap ${activeTab === "about" ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"}`}>About</button>
                            {(!community.is_private || isMember) && (
                                <button onClick={() => setActiveTab("members")} className={`px-4 py-3 border-b-2 font-medium text-sm transition select-none whitespace-nowrap ${activeTab === "members" ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"}`}>Members</button>
                            )}
                            {isOwner && (
                                <button onClick={() => setActiveTab("settings")} className={`px-4 py-3 border-b-2 font-medium text-sm transition select-none whitespace-nowrap ${activeTab === "settings" ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"}`}>Settings</button>
                            )}
                        </div>

                        {/* Content Gate */}
                        {(!community.is_private || isMember) ? (
                            <div className="min-h-[50vh]">
                                {activeTab === "settings" ? (
                                    <CommunitySettings community={community} />
                                ) : activeTab === "members" ? (
                                    <Members community={community} />
                                ) : activeTab === "posts" ? (
                                    <div>
                                        {isMember &&
                                            <div className="bg-[#1c1c1c] border border-white/5 rounded-xl p-3 mb-6 flex items-center gap-3 shadow-sm w-full transition-colors hover:border-white/20">
                                                <CreatePostDialog community={community}>
                                                    <button className="w-10 h-10 rounded-full bg-[#111111] overflow-hidden flex items-center justify-center font-bold text-indigo-100/90 text-[11px] shrink-0 hover:opacity-80 transition-opacity border border-white/5">
                                                        ME
                                                    </button>
                                                </CreatePostDialog>
                                                <CreatePostDialog community={community}>
                                                    <button className="flex-1 text-left  transition-colors text-white/50 text-[14px] px-5 py-3 ">
                                                        What's on your mind?
                                                    </button>
                                                </CreatePostDialog>
                                            </div>
                                        }

                                        {posts.length > 0 ? (
                                            <div className="flex flex-col gap-3">
                                                {posts.map(post => <PostCard key={post.id} post={post} />)}
                                            </div>
                                        ) : (
                                            <div className="p-12 rounded-xl flex flex-col items-center justify-center text-center text-muted-foreground bg-muted/20">
                                                <MessageSquare className="h-10 w-10 opacity-30 mb-4" />
                                                <h4 className="font-semibold text-foreground text-lg capitalize">No posts yet</h4>
                                                <p className="text-sm max-w-xs mt-1">
                                                    {isMember && "Be the first to share something!"}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                ) : null}
                            </div>
                        ) : (
                            <div className="mt-8 p-12 border-2 border-dashed border-border rounded-xl flex flex-col items-center justify-center text-center text-muted-foreground bg-muted/10">
                                <Lock className="h-12 w-12 text-muted-foreground/40 mb-4" />
                                <h4 className="font-semibold text-foreground text-xl">Private Community</h4>
                                <p className="text-sm text-muted-foreground max-w-sm mt-2">
                                    Only approved members can view posts, discussions, and member details. Join to unlock full access.
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Right Column (Sidebar Widgets) */}
                    <div className="hidden lg:flex flex-col gap-4 sticky top-6">

                        {/* About Widget */}
                        <div className="bg-[#1c1c1c] border border-white/5 rounded-xl p-5 shadow-sm">
                            <h3 className="text-[11px] font-bold text-white/40 uppercase tracking-widest mb-4">About Community</h3>
                            {community.description ? (
                                <p className="text-[13px] text-white/80 leading-relaxed mb-6">
                                    {community.description}
                                </p>
                            ) : (
                                <p className="text-[13px] text-white/50 italic mb-6">No description provided...</p>
                            )}

                            <div className="flex items-center justify-between text-[13px] border-t border-white/10 pt-4 font-medium">
                                <span className="text-white/40">Created</span>
                                <span className="text-white/90">
                                    {community.created_at ? format(new Date(community.created_at + "Z"), 'MMM d, yyyy') : 'Unknown'}
                                </span>
                            </div>
                            <div className="flex items-center justify-between text-[13px] pt-3 font-medium">
                                <span className="text-white/40">Topic</span>
                                <span className="text-white/90">Curated Science</span>
                            </div>
                        </div>

                        {/* Curators Widget */}
                        <CommunityCuratorsWidget community={community} />

                        {/* Footer Legal Metrics */}
                        {/* <div className="text-[10px] text-white/20 flex flex-wrap items-center gap-x-3 gap-y-1 px-1 mt-4 max-w-[250px]">
                            <a href="#" className="hover:text-white/50 transition-colors tracking-wide hover:underline cursor-pointer">Privacy</a>
                            <a href="#" className="hover:text-white/50 transition-colors tracking-wide hover:underline cursor-pointer">Terms</a>
                            <a href="#" className="hover:text-white/50 transition-colors tracking-wide hover:underline cursor-pointer">Guidelines</a>
                        </div> */}

                    </div>
                </div>

            </div>

            {/* Subscription Dialog */}
            <SubscriptionDialog
                open={showSubscriptionModal}
                onOpenChange={setShowSubscriptionModal}
                community={community}
                subscriptionPlan={subscriptionPlan}
            />
        </div>
    );
}
