"use client";
import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock, Globe, Users, ArrowLeft, Image as ImageIcon, MessageSquare, Loader2, MoreVertical, LogOut, FileText, Calendar } from "lucide-react";
import { format } from "date-fns";
import { CommunitySettings } from "../components/CommunitySettings";
import { Members } from "../components/Members";
import { CreatePostDialog } from "../components/CreatePostDialog";
import { PostCard } from "../components/PostCard";
import { CommunityCuratorsWidget } from "../components/CommunityCuratorsWidget";
import { SubscriptionDialog } from "../components/SubscriptionDialog";
import { apiFetchCommunity, apiFetchSubscription } from "@/lib/api";
import { checkSuspendedUser } from "@/lib/auth-guard";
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
import { useSessionStore } from "@/app/store/session";

export default function CommunityClientProfile({ initialCommunity, isMember }) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [isVerifyingPayment, setIsVerifyingPayment] = useState(false);
    const hydrateCommunity = useCommunityStore(state => state.hydrateCommunity);
    const storeCommunity = useCommunityStore(state => state.community);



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
    const user = useSessionStore((state) => state.user);

    const handleJoin = async () => {
        if (checkSuspendedUser(user)) return;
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
    useEffect(() => {
        const reference = searchParams.get("reference") || searchParams.get("trxref");
        if (!reference) return;

        let pollCount = 0;
        const maxPolls = 10;
        setIsVerifyingPayment(true);

        const pollPaymentStatus = async () => {
            try {
                const res = await apiFetchSubscription(`/subscription/payment/verify/${reference}`);
                if (res.ok) {
                    const data = await res.json();
                    if (data.status === "paid") {
                        toast.success("Payment verified!", {
                            description: "Your subscription is now active."
                        });
                        setIsVerifyingPayment(false);
                        router.replace(`/c/${community.id}`);
                        router.refresh();
                        return;
                    }
                }
            } catch (err) {
                console.error("Error verifying payment status:", err);
            }

            pollCount += 1;
            if (pollCount < maxPolls) {
                setTimeout(pollPaymentStatus, 2000);
            } else {
                toast.error("Verification Timeout", {
                    description: "We are still processing your payment. Please refresh the page in a few moments."
                });
                setIsVerifyingPayment(false);
                router.replace(`/c/${community.id}`);
            }
        };

        pollPaymentStatus();
    }, [searchParams, router, community?.id]);

    useEffect(() => {
        if (initialCommunity) hydrateCommunity(initialCommunity);
    }, [initialCommunity, hydrateCommunity]);

    return (
        <div className="w-full min-h-screen bg-background">
            {isVerifyingPayment && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center text-center p-6">
                    <Loader2 className="h-10 w-10 text-white animate-spin mb-4" />
                    <h3 className="text-xl font-bold text-white mb-2">Verifying Payment</h3>
                    <p className="text-sm text-zinc-400 max-w-xs">
                        We are verifying your transaction with the payment gateway. Please do not close or refresh this page.
                    </p>
                </div>
            )}
            {/* Banner Section */}
            <div className="relative h-56 w-full sm:h-72 bg-[#1f1f1f] overflow-hidden group">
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
            <div className="mx-auto max-w-[1080px] px-4 sm:px-6 relative">
                <div className="-mt-14 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between z-20 relative">

                    <div className="flex items-end gap-4">
                        {/* Avatar */}
                        <div className="h-28 w-28 rounded-full ring-4 ring-background bg-[#111111] flex items-center justify-center overflow-hidden shrink-0">
                            {community?.avatar_url ? (
                                <img src={community.avatar_url} alt={community.name} className="w-full h-full object-cover" />
                            ) : (
                                <span className="text-3xl font-bold text-white/30 uppercase">{community.name?.charAt(0)}</span>
                            )}
                        </div>

                        {/* Info Strings */}
                        <div className="pb-2">
                            <h1 className="font-serif text-[32px] font-medium text-white leading-none">{community.name}</h1>
                            <div className="mt-2 text-[13px] text-white/60">@{community.slug || community.name.toLowerCase().replace(/\s/g, '')}</div>
                        </div>
                    </div>

                    {/* Interaction Buttons Map */}
                    <div className="flex items-center gap-2 pb-2">
                        {!isMember ? (
                            <>
                                {community.pending_approval ? (
                                    <button disabled className="px-4 py-2.5 bg-white/5 text-white/40 text-[14px] font-medium rounded-md cursor-not-allowed border border-white/10 transition-all shadow-sm">
                                        Pending
                                    </button>
                                ) : (
                                    <button
                                        onClick={handleJoin}
                                        disabled={isJoining}
                                        className="px-4 py-2.5 bg-white hover:bg-white/90 text-background text-[14px] font-medium rounded-md transition-colors shadow-sm active:scale-[0.98] disabled:opacity-50"
                                    >
                                        {isJoining ? (
                                            <Loader2 size={16} className="animate-spin" />
                                        ) : (community.settings?.require_approval || community.is_private) ? (
                                            "Request to Join"
                                        ) : (
                                            "Join community"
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
                                        <button className="px-4 py-2 bg-white hover:bg-white/90 text-background text-[14px] font-medium rounded-md transition-colors shadow-sm active:scale-[0.98] flex items-center gap-2">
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

                {/* Description and Stats */}
                <div className="mb-6">
                    <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-white/70">
                        {community.description || "Welcome to the community."}
                    </p>

                    {community.tags && community.tags.length > 0 && (
                        <div className="mt-3.5 flex flex-wrap gap-2">
                            {community.tags.map((tag) => (
                                <span
                                    key={tag}
                                    className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white/5 text-[#F2F1ED]/95 border border-white/10"
                                >
                                    #{tag}
                                </span>
                            ))}
                        </div>
                    )}

                    <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[13px] text-white/60">
                        <span className="inline-flex items-center gap-1.5">
                            <Users size={14} />
                            {(community.member_count || 0).toLocaleString()} members
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                            <FileText size={14} />
                            {posts.length || 0} posts
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                            <Calendar size={14} />
                            Since {community.created_at ? format(new Date(community.created_at + "Z"), 'MMM yyyy') : 'Unknown'}
                        </span>
                    </div>
                </div>

                {/* Tabs Row (Full width) */}
                <div className="flex overflow-x-auto border-b border-white/10 mb-6 gap-8">
                    <button onClick={() => setActiveTab("posts")} className={`pb-3 font-medium text-[13px] transition select-none whitespace-nowrap relative ${activeTab === "posts" ? "text-white" : "text-white/40 hover:text-white/70"}`}>
                        Posts
                        {activeTab === "posts" && <div className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-white"></div>}
                    </button>
                    {(!community.is_private || isMember) && (
                        <button onClick={() => setActiveTab("members")} className={`pb-3 font-medium text-[13px] transition select-none whitespace-nowrap relative ${activeTab === "members" ? "text-white" : "text-white/40 hover:text-white/70"}`}>
                            Members
                            {activeTab === "members" && <div className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-white"></div>}
                        </button>
                    )}
                    {/* <button onClick={() => setActiveTab("about")} className={`pb-3 font-medium text-[13px] transition select-none whitespace-nowrap relative ${activeTab === "about" ? "text-white" : "text-white/40 hover:text-white/70"}`}>
                        About
                        {activeTab === "about" && <div className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-white"></div>}
                    </button> */}
                    {isOwner && (
                        <button onClick={() => setActiveTab("settings")} className={`pb-3 font-medium text-[13px] transition select-none whitespace-nowrap relative ${activeTab === "settings" ? "text-white" : "text-white/40 hover:text-white/70"}`}>
                            Settings
                            {activeTab === "settings" && <div className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-white"></div>}
                        </button>
                    )}
                </div>

                {/* Unified Layout Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-10 items-start">

                    {/* Left Column (Main Stage) */}
                    <div className="flex flex-col min-w-0">

                        {/* Content Gate */}
                        {(!community.is_private || isMember) ? (
                            <div className="min-h-[50vh]">
                                {activeTab === "settings" ? (
                                    <CommunitySettings community={community} />
                                ) : activeTab === "members" ? (
                                    <Members community={community} />
                                ) : activeTab === "posts" ? (
                                    <div>
                                        <div className="flex items-center justify-between mb-4 text-[12px]">
                                            {/* <div className="flex gap-4">
                                                <button className="text-white font-medium border-b-[1px] border-white pb-1">Hot</button>
                                                <button className="text-white/40 hover:text-white pb-1 transition-colors">New</button>
                                                <button className="text-white/40 hover:text-white pb-1 transition-colors">Top</button>
                                            </div> */}
                                            {isMember && (
                                                <CreatePostDialog community={community}>
                                                    <button className="text-white/50 hover:text-white transition-colors flex items-center gap-1.5">
                                                        Write a post <span className="opacity-80">→</span>
                                                    </button>
                                                </CreatePostDialog>
                                            )}
                                        </div>

                                        {isMember &&
                                            <div className="bg-transparent border border-white/10 border-dashed rounded-xl p-3.5 mb-8 flex items-center gap-3 w-full transition-colors hover:border-white/20">
                                                <CreatePostDialog community={community}>
                                                    <button className="w-7 h-7 rounded-full bg-white/10 overflow-hidden flex items-center justify-center font-bold text-white/50 text-[9px] shrink-0 hover:opacity-80 transition-opacity ml-1">
                                                        ME
                                                    </button>
                                                </CreatePostDialog>
                                                <CreatePostDialog community={community}>
                                                    <button className="flex-1 text-left transition-colors text-white/30 text-[13px] px-2 py-1">
                                                        Share something with {community.name}...
                                                    </button>
                                                </CreatePostDialog>
                                            </div>
                                        }

                                        {isFetchingPosts ? (
                                            <div className="flex flex-col gap-3">
                                                {[1, 2, 3].map((i) => (
                                                    <div key={i} className=" rounded-2xl p-4 sm:p-5 animate-pulse">
                                                        <div className="flex items-center gap-3 mb-4">
                                                            <div className="w-10 h-10 rounded-full bg-white/5"></div>
                                                            <div className="flex flex-col gap-2 flex-1">
                                                                <div className="h-3.5 bg-white/5 rounded-md w-32"></div>
                                                                <div className="h-2.5 bg-white/5 rounded-md w-20"></div>
                                                            </div>
                                                        </div>
                                                        <div className="space-y-2 mb-4">
                                                            <div className="h-3.5 bg-white/5 rounded-md w-full"></div>
                                                            <div className="h-3.5 bg-white/5 rounded-md w-5/6"></div>
                                                            <div className="h-3.5 bg-white/5 rounded-md w-4/6"></div>
                                                        </div>
                                                        <div className="h-48 bg-white/5 rounded-xl w-full mb-4"></div>
                                                        <div className="flex gap-4">
                                                            <div className="h-8 w-16 bg-white/5 rounded-full"></div>
                                                            <div className="h-8 w-16 bg-white/5 rounded-full"></div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : posts.length > 0 ? (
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
                    <div className="hidden lg:flex flex-col gap-6 sticky top-6 pt-0">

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
