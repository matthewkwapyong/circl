"use client";

import React, { useState, useEffect } from "react";
import {
    Users,
    Building2,
    FileText,
    Wallet,
    ShieldAlert,
    Search,
    Lock,
    Unlock,
    Trash2,
    UserX,
    UserCheck,
    RefreshCw,
    ShieldCheck,
    ArrowUpRight,
    MessageSquare
} from "lucide-react";
import {
    fetchAdminAuthMetrics,
    fetchAdminUsers,
    updateAdminUserStatus,
    fetchAdminCommunityMetrics,
    fetchAdminCommunities,
    updateAdminCommunityPrivacy,
    deleteAdminCommunity,
    fetchAdminPosts,
    updateAdminPostLocked,
    deleteAdminPost
} from "@/lib/api";
import { toast } from "sonner";
import Link from "next/link";
import { CommunityCombobox } from "./components/CommunityCombobox";

export default function AdminPage() {
    const [activeTab, setActiveTab] = useState("dashboard");

    // Metrics state
    const [authMetrics, setAuthMetrics] = useState(null);
    const [commMetrics, setCommMetrics] = useState(null);
    const [isLoadingMetrics, setIsLoadingMetrics] = useState(true);

    // Users tab state
    const [users, setUsers] = useState([]);
    const [userSearch, setUserSearch] = useState("");
    const [isLoadingUsers, setIsLoadingUsers] = useState(false);

    // Communities tab state
    const [communities, setCommunities] = useState([]);
    const [commSearch, setCommSearch] = useState("");
    const [isLoadingCommunities, setIsLoadingCommunities] = useState(false);

    // Posts tab state
    const [posts, setPosts] = useState([]);
    const [postSearch, setPostSearch] = useState("");
    const [postCommunityFilter, setPostCommunityFilter] = useState("");
    const [isLoadingPosts, setIsLoadingPosts] = useState(false);

    const loadMetrics = async () => {
        setIsLoadingMetrics(true);
        try {
            const [authRes, commRes] = await Promise.all([
                fetchAdminAuthMetrics().catch(() => null),
                fetchAdminCommunityMetrics().catch(() => null)
            ]);

            if (authRes?.ok) {
                const data = await authRes.json();
                setAuthMetrics(data);
            }
            if (commRes?.ok) {
                const data = await commRes.json();
                setCommMetrics(data);
            }
        } catch (err) {
            console.error("Metrics load error:", err);
        } finally {
            setIsLoadingMetrics(false);
        }
    };

    const loadUsers = async (searchQuery = "") => {
        setIsLoadingUsers(true);
        try {
            const res = await fetchAdminUsers(searchQuery);
            if (res.ok) {
                const data = await res.json();
                setUsers(data || []);
            } else {
                toast.error("Failed to load platform users");
            }
        } catch (err) {
            toast.error("Error loading users");
        } finally {
            setIsLoadingUsers(false);
        }
    };

    const loadCommunities = async (searchQuery = "") => {
        setIsLoadingCommunities(true);
        try {
            const res = await fetchAdminCommunities(searchQuery);
            if (res.ok) {
                const data = await res.json();
                setCommunities(data || []);
            } else {
                toast.error("Failed to load platform communities");
            }
        } catch (err) {
            toast.error("Error loading communities");
        } finally {
            setIsLoadingCommunities(false);
        }
    };

    const loadPosts = async (searchQuery = "", communityId = "") => {
        setIsLoadingPosts(true);
        try {
            const res = await fetchAdminPosts(searchQuery, communityId);
            if (res.ok) {
                const data = await res.json();
                setPosts(data || []);
            } else {
                toast.error("Failed to load posts");
            }
        } catch (err) {
            toast.error("Error loading posts");
        } finally {
            setIsLoadingPosts(false);
        }
    };

    useEffect(() => {
        loadMetrics();
    }, []);

    useEffect(() => {
        if (activeTab === "users") {
            const timer = setTimeout(() => loadUsers(userSearch), 300);
            return () => clearTimeout(timer);
        }
    }, [activeTab, userSearch]);

    useEffect(() => {
        if (activeTab === "communities") {
            const timer = setTimeout(() => loadCommunities(commSearch), 300);
            return () => clearTimeout(timer);
        }
    }, [activeTab, commSearch]);

    useEffect(() => {
        if (activeTab === "posts") {
            if (communities.length === 0) {
                loadCommunities();
            }
            const timer = setTimeout(() => loadPosts(postSearch, postCommunityFilter), 300);
            return () => clearTimeout(timer);
        }
    }, [activeTab, postSearch, postCommunityFilter]);

    const handleToggleUserStatus = async (userId, currentStatus) => {
        const nextStatus = currentStatus === "active" ? "suspended" : "active";
        try {
            const res = await updateAdminUserStatus(userId, nextStatus);
            if (res.ok) {
                toast.success(`User status updated to ${nextStatus}`);
                setUsers(prev => prev.map(u => u.id === userId ? { ...u, status: nextStatus } : u));
                loadMetrics();
            } else {
                toast.error("Failed to update user status");
            }
        } catch (err) {
            toast.error("Network error");
        }
    };

    const handleToggleCommunityPrivacy = async (communityId, currentIsPrivate) => {
        const nextIsPrivate = !currentIsPrivate;
        try {
            const res = await updateAdminCommunityPrivacy(communityId, nextIsPrivate);
            if (res.ok) {
                toast.success(`Community set to ${nextIsPrivate ? 'Private' : 'Public'}`);
                setCommunities(prev => prev.map(c => c.id === communityId ? { ...c, is_private: nextIsPrivate } : c));
                loadMetrics();
            } else {
                toast.error("Failed to update community privacy");
            }
        } catch (err) {
            toast.error("Network error");
        }
    };

    const handleDeleteCommunity = async (communityId, name) => {
        if (!confirm(`Are you sure you want to delete community "${name}"? This action cannot be undone.`)) {
            return;
        }

        try {
            const res = await deleteAdminCommunity(communityId);
            if (res.ok) {
                toast.success(`Community "${name}" removed`);
                setCommunities(prev => prev.filter(c => c.id !== communityId));
                loadMetrics();
            } else {
                toast.error("Failed to delete community");
            }
        } catch (err) {
            toast.error("Network error");
        }
    };

    const handleTogglePostLocked = async (postId, currentIsLocked) => {
        const nextIsLocked = !currentIsLocked;
        try {
            const res = await updateAdminPostLocked(postId, nextIsLocked);
            if (res.ok) {
                toast.success(`Post ${nextIsLocked ? 'Locked' : 'Unlocked'}`);
                setPosts(prev => prev.map(p => p.id === postId ? { ...p, is_locked: nextIsLocked } : p));
            } else {
                toast.error("Failed to update post lock state");
            }
        } catch (err) {
            toast.error("Network error");
        }
    };

    const handleDeletePost = async (postId, title) => {
        const postLabel = title ? `"${title}"` : "this post";
        if (!confirm(`Are you sure you want to delete ${postLabel}? This action cannot be undone.`)) {
            return;
        }

        try {
            const res = await deleteAdminPost(postId);
            if (res.ok) {
                toast.success(`Post ${postLabel} deleted`);
                setPosts(prev => prev.filter(p => p.id !== postId));
                loadMetrics();
            } else {
                toast.error("Failed to delete post");
            }
        } catch (err) {
            toast.error("Network error");
        }
    };

    return (
        <div className="max-w-6xl mx-auto px-4 py-8 w-full min-h-screen text-[#F2F1ED]">
            
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2.5 text-[#F2F1ED]">
                        <ShieldCheck className="w-8 h-8 text-[#F9F3E9]" strokeWidth={1.5} />
                        Admin Portal
                    </h1>
                    <p className="text-sm text-[#8B8B8F] mt-1">
                        Platform metrics, user governance, post locking, and moderation control center.
                    </p>
                </div>
                <button
                    onClick={() => {
                        loadMetrics();
                        if (activeTab === "users") loadUsers(userSearch);
                        if (activeTab === "communities") loadCommunities(commSearch);
                        if (activeTab === "posts") loadPosts(postSearch);
                    }}
                    className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-full text-xs font-semibold transition-all inline-flex items-center gap-2 w-fit cursor-pointer select-none"
                >
                    <RefreshCw size={13} className={isLoadingMetrics ? "animate-spin" : ""} />
                    Refresh Data
                </button>
            </div>

            {/* Navigation Tabs */}
            <div className="flex items-center gap-2 border-b border-white/10 pb-3 mb-8 overflow-x-auto scrollbar-none">
                {[
                    { id: "dashboard", label: "Dashboard", icon: Building2 },
                    { id: "users", label: "Users", icon: Users },
                    { id: "communities", label: "Communities", icon: ShieldCheck },
                    { id: "posts", label: "Posts Moderation", icon: FileText },
                    { id: "reports", label: "Reports (Coming Soon)", icon: ShieldAlert }
                ].map((tab) => {
                    const Icon = tab.icon;
                    const active = activeTab === tab.id;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-2 cursor-pointer select-none ${
                                active
                                    ? "bg-[#F9F3E9] text-[#18181B] shadow-[0_0_12px_rgba(249,243,233,0.15)]"
                                    : "bg-white/5 text-[#8B8B8F] hover:text-white hover:bg-white/10"
                            }`}
                        >
                            <Icon size={14} />
                            {tab.label}
                        </button>
                    );
                })}
            </div>

            {/* TAB 1: DASHBOARD */}
            {activeTab === "dashboard" && (
                <div className="space-y-8">
                    {/* Metrics Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {/* Total Users */}
                        <div className="bg-[#141416] border border-white/5 rounded-2xl p-5 shadow-sm">
                            <div className="flex items-center justify-between text-[#8B8B8F] mb-3">
                                <span className="text-xs font-bold uppercase tracking-wider">Total Users</span>
                                <Users size={18} className="text-[#F9F3E9]" />
                            </div>
                            <div className="text-3xl font-extrabold text-[#F2F1ED]">
                                {isLoadingMetrics ? "..." : (authMetrics?.total_users ?? 0).toLocaleString()}
                            </div>
                            <div className="text-[11px] text-[#8B8B8F] mt-2 flex items-center gap-2">
                                <span className="text-emerald-400 font-semibold">{authMetrics?.active_users ?? 0} active</span>
                                <span>•</span>
                                <span className="text-rose-400 font-semibold">{authMetrics?.suspended_users ?? 0} suspended</span>
                            </div>
                        </div>

                        {/* Total Communities */}
                        <div className="bg-[#141416] border border-white/5 rounded-2xl p-5 shadow-sm">
                            <div className="flex items-center justify-between text-[#8B8B8F] mb-3">
                                <span className="text-xs font-bold uppercase tracking-wider">Communities</span>
                                <Building2 size={18} className="text-[#F9F3E9]" />
                            </div>
                            <div className="text-3xl font-extrabold text-[#F2F1ED]">
                                {isLoadingMetrics ? "..." : (commMetrics?.total_communities ?? 0).toLocaleString()}
                            </div>
                            <div className="text-[11px] text-[#8B8B8F] mt-2 flex items-center gap-2">
                                <span>{commMetrics?.public_communities ?? 0} public</span>
                                <span>•</span>
                                <span>{commMetrics?.private_communities ?? 0} private</span>
                            </div>
                        </div>

                        {/* Total Posts */}
                        <div className="bg-[#141416] border border-white/5 rounded-2xl p-5 shadow-sm">
                            <div className="flex items-center justify-between text-[#8B8B8F] mb-3">
                                <span className="text-xs font-bold uppercase tracking-wider">Total Posts</span>
                                <FileText size={18} className="text-[#F9F3E9]" />
                            </div>
                            <div className="text-3xl font-extrabold text-[#F2F1ED]">
                                {isLoadingMetrics ? "..." : (commMetrics?.total_posts ?? 0).toLocaleString()}
                            </div>
                            <div className="text-[11px] text-[#8B8B8F] mt-2">
                                Across all public & private groups
                            </div>
                        </div>

                        {/* Platform Earnings / Subscriptions */}
                        <div className="bg-[#141416] border border-white/5 rounded-2xl p-5 shadow-sm">
                            <div className="flex items-center justify-between text-[#8B8B8F] mb-3">
                                <span className="text-xs font-bold uppercase tracking-wider">Subscriptions</span>
                                <Wallet size={18} className="text-[#F9F3E9]" />
                            </div>
                            <div className="text-3xl font-extrabold text-[#F2F1ED]">
                                Active
                            </div>
                            <div className="text-[11px] text-[#8B8B8F] mt-2">
                                Creator memberships & wallet transactions
                            </div>
                        </div>
                    </div>

                    {/* Quick System Overview */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-[#141416] border border-white/5 rounded-2xl p-6">
                            <h3 className="font-bold text-base text-[#F2F1ED] mb-2 flex items-center gap-2">
                                <Users size={16} className="text-[#F9F3E9]" />
                                User Governance
                            </h3>
                            <p className="text-xs text-[#8B8B8F] mb-4">
                                Manage user account statuses, view profiles, and handle suspensions.
                            </p>
                            <button
                                onClick={() => setActiveTab("users")}
                                className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold rounded-full transition-all inline-flex items-center gap-1.5 cursor-pointer"
                            >
                                Manage Users
                                <ArrowUpRight size={13} />
                            </button>
                        </div>

                        <div className="bg-[#141416] border border-white/5 rounded-2xl p-6">
                            <h3 className="font-bold text-base text-[#F2F1ED] mb-2 flex items-center gap-2">
                                <Building2 size={16} className="text-[#F9F3E9]" />
                                Community Moderation
                            </h3>
                            <p className="text-xs text-[#8B8B8F] mb-4">
                                Review communities, toggle privacy flags, or remove violating groups.
                            </p>
                            <button
                                onClick={() => setActiveTab("communities")}
                                className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold rounded-full transition-all inline-flex items-center gap-1.5 cursor-pointer"
                            >
                                Manage Communities
                                <ArrowUpRight size={13} />
                            </button>
                        </div>

                        <div className="bg-[#141416] border border-white/5 rounded-2xl p-6">
                            <h3 className="font-bold text-base text-[#F2F1ED] mb-2 flex items-center gap-2">
                                <FileText size={16} className="text-[#F9F3E9]" />
                                Post Moderation & Locking
                            </h3>
                            <p className="text-xs text-[#8B8B8F] mb-4">
                                Lock posts to prevent new comments or delete violating discussions.
                            </p>
                            <button
                                onClick={() => setActiveTab("posts")}
                                className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold rounded-full transition-all inline-flex items-center gap-1.5 cursor-pointer"
                            >
                                Manage Posts
                                <ArrowUpRight size={13} />
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* TAB 2: USERS */}
            {activeTab === "users" && (
                <div className="space-y-6">
                    {/* Search Bar */}
                    <div className="relative w-full max-w-md">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8B8B8F]" size={16} />
                        <input
                            type="text"
                            placeholder="Search by email, username, or name..."
                            value={userSearch}
                            onChange={(e) => setUserSearch(e.target.value)}
                            className="w-full bg-[#141416] border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-[#F2F1ED] placeholder-[#8B8B8F] focus:outline-none focus:border-white/20 transition-all"
                        />
                    </div>

                    {/* Users Table */}
                    <div className="bg-[#141416] border border-white/5 rounded-2xl overflow-hidden shadow-sm">
                        {isLoadingUsers ? (
                            <div className="p-8 text-center text-xs text-[#8B8B8F] animate-pulse">
                                Loading platform users...
                            </div>
                        ) : users.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse text-xs">
                                    <thead>
                                        <tr className="border-b border-white/10 text-[#8B8B8F] uppercase text-[10px] tracking-wider bg-white/[0.02]">
                                            <th className="py-3 px-4 font-bold">User</th>
                                            <th className="py-3 px-4 font-bold">Email</th>
                                            <th className="py-3 px-4 font-bold">Status</th>
                                            <th className="py-3 px-4 font-bold">Roles</th>
                                            <th className="py-3 px-4 font-bold text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                        {users.map((user) => {
                                            const isSuspended = user.status === "suspended";
                                            return (
                                                <tr key={user.id} className="hover:bg-white/[0.02] transition-colors">
                                                    <td className="py-3.5 px-4 font-semibold text-[#F2F1ED]">
                                                        <div className="flex items-center gap-2.5">
                                                            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center font-bold text-xs shrink-0 select-none">
                                                                {(user.username || user.email).substring(0, 2).toUpperCase()}
                                                            </div>
                                                            <div>
                                                                <div className="font-bold text-[#F2F1ED]">
                                                                    {user.firstname || user.lastname
                                                                        ? `${user.firstname || ""} ${user.lastname || ""}`.trim()
                                                                        : user.username || "User"}
                                                                </div>
                                                                {user.username && (
                                                                    <div className="text-[11px] text-[#8B8B8F]">@{user.username}</div>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="py-3.5 px-4 text-[#8B8B8F]">{user.email}</td>
                                                    <td className="py-3.5 px-4">
                                                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                                                            isSuspended
                                                                ? "bg-rose-500/10 text-rose-400 border-rose-500/20"
                                                                : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                                                        }`}>
                                                            {user.status.toUpperCase()}
                                                        </span>
                                                    </td>
                                                    <td className="py-3.5 px-4">
                                                        <div className="flex items-center gap-1 flex-wrap">
                                                            {(user.roles || ["user"]).map((r) => (
                                                                <span key={r} className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-[10px] font-semibold text-[#8B8B8F]">
                                                                    {r}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    </td>
                                                    <td className="py-3.5 px-4 text-right">
                                                        <button
                                                            onClick={() => handleToggleUserStatus(user.id, user.status)}
                                                            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all inline-flex items-center gap-1.5 cursor-pointer ${
                                                                isSuspended
                                                                    ? "bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300"
                                                                    : "bg-rose-500/15 hover:bg-rose-500/25 text-rose-300"
                                                            }`}
                                                        >
                                                            {isSuspended ? (
                                                                <>
                                                                    <UserCheck size={13} />
                                                                    Unsuspend
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <UserX size={13} />
                                                                    Suspend
                                                                </>
                                                            )}
                                                        </button>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="p-8 text-center text-xs text-[#8B8B8F]">
                                No platform users found.
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* TAB 3: COMMUNITIES */}
            {activeTab === "communities" && (
                <div className="space-y-6">
                    {/* Search Bar */}
                    <div className="relative w-full max-w-md">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8B8B8F]" size={16} />
                        <input
                            type="text"
                            placeholder="Search by community name or slug..."
                            value={commSearch}
                            onChange={(e) => setCommSearch(e.target.value)}
                            className="w-full bg-[#141416] border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-[#F2F1ED] placeholder-[#8B8B8F] focus:outline-none focus:border-white/20 transition-all"
                        />
                    </div>

                    {/* Communities Table */}
                    <div className="bg-[#141416] border border-white/5 rounded-2xl overflow-hidden shadow-sm">
                        {isLoadingCommunities ? (
                            <div className="p-8 text-center text-xs text-[#8B8B8F] animate-pulse">
                                Loading platform communities...
                            </div>
                        ) : communities.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse text-xs">
                                    <thead>
                                        <tr className="border-b border-white/10 text-[#8B8B8F] uppercase text-[10px] tracking-wider bg-white/[0.02]">
                                            <th className="py-3 px-4 font-bold">Community</th>
                                            <th className="py-3 px-4 font-bold">Members</th>
                                            <th className="py-3 px-4 font-bold">Privacy</th>
                                            <th className="py-3 px-4 font-bold">Type</th>
                                            <th className="py-3 px-4 font-bold text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                        {communities.map((comm) => (
                                            <tr key={comm.id} className="hover:bg-white/[0.02] transition-colors">
                                                <td className="py-3.5 px-4 font-semibold text-[#F2F1ED]">
                                                    <div className="flex items-center gap-2.5">
                                                        {comm.avatar_url ? (
                                                            <img src={comm.avatar_url} alt="" className="w-8 h-8 rounded-full object-cover shrink-0 border border-white/10" />
                                                        ) : (
                                                            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center font-bold text-xs shrink-0 select-none">
                                                                {comm.name.substring(0, 2).toUpperCase()}
                                                            </div>
                                                        )}
                                                        <div>
                                                            <Link href={`/c/${comm.slug}`} className="font-bold text-[#F2F1ED] hover:text-[#F9F3E9] transition-colors">
                                                                {comm.name}
                                                            </Link>
                                                            <div className="text-[11px] text-[#8B8B8F]">c/{comm.slug}</div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="py-3.5 px-4 text-[#8B8B8F]">
                                                    {(comm.member_count || 0).toLocaleString()}
                                                </td>
                                                <td className="py-3.5 px-4">
                                                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border inline-flex items-center gap-1 ${
                                                        comm.is_private
                                                            ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
                                                            : "bg-blue-500/10 text-blue-400 border-blue-500/20"
                                                    }`}>
                                                        {comm.is_private ? <Lock size={10} /> : <Unlock size={10} />}
                                                        {comm.is_private ? "PRIVATE" : "PUBLIC"}
                                                    </span>
                                                </td>
                                                <td className="py-3.5 px-4">
                                                    <span className={`px-2 py-0.5 rounded-md border text-[10px] font-semibold ${
                                                        comm.is_paid ? "bg-purple-500/10 text-purple-300 border-purple-500/20" : "bg-white/5 text-[#8B8B8F] border-white/10"
                                                    }`}>
                                                        {comm.is_paid ? "PAID" : "FREE"}
                                                    </span>
                                                </td>
                                                <td className="py-3.5 px-4 text-right">
                                                    <div className="flex items-center justify-end gap-2">
                                                        <button
                                                            onClick={() => handleToggleCommunityPrivacy(comm.id, comm.is_private)}
                                                            className="px-3 py-1.5 bg-white/5 hover:bg-white/10 text-white rounded-full text-xs font-semibold transition-all inline-flex items-center gap-1 cursor-pointer"
                                                        >
                                                            {comm.is_private ? <Unlock size={12} /> : <Lock size={12} />}
                                                            {comm.is_private ? "Make Public" : "Make Private"}
                                                        </button>

                                                        <button
                                                            onClick={() => handleDeleteCommunity(comm.id, comm.name)}
                                                            className="px-3 py-1.5 bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 rounded-full text-xs font-semibold transition-all inline-flex items-center gap-1 cursor-pointer"
                                                        >
                                                            <Trash2 size={12} />
                                                            Delete
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="p-8 text-center text-xs text-[#8B8B8F]">
                                No communities found.
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* TAB 4: POSTS MODERATION */}
            {activeTab === "posts" && (
                <div className="space-y-6">
                    {/* Search & Community Filter Controls */}
                    <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                        {/* Search Bar */}
                        <div className="relative w-full max-w-md">
                            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8B8B8F]" size={16} />
                            <input
                                type="text"
                                placeholder="Search by post title, body, or community..."
                                value={postSearch}
                                onChange={(e) => setPostSearch(e.target.value)}
                                className="w-full bg-[#141416] border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-[#F2F1ED] placeholder-[#8B8B8F] focus:outline-none focus:border-white/20 transition-all"
                            />
                        </div>

                        {/* Community Filter Combobox */}
                        <CommunityCombobox
                            communities={communities}
                            selectedId={postCommunityFilter}
                            onSelect={setPostCommunityFilter}
                        />
                    </div>

                    {/* Posts Table */}
                    <div className="bg-[#141416] border border-white/5 rounded-2xl overflow-hidden shadow-sm">
                        {isLoadingPosts ? (
                            <div className="p-8 text-center text-xs text-[#8B8B8F] animate-pulse">
                                Loading posts...
                            </div>
                        ) : posts.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse text-xs">
                                    <thead>
                                        <tr className="border-b border-white/10 text-[#8B8B8F] uppercase text-[10px] tracking-wider bg-white/[0.02]">
                                            <th className="py-3 px-4 font-bold">Post Title / Content</th>
                                            <th className="py-3 px-4 font-bold">Community</th>
                                            <th className="py-3 px-4 font-bold">Engagement</th>
                                            <th className="py-3 px-4 font-bold">Lock State</th>
                                            <th className="py-3 px-4 font-bold text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                        {posts.map((post) => (
                                            <tr key={post.id} className="hover:bg-white/[0.02] transition-colors">
                                                <td className="py-3.5 px-4 font-semibold text-[#F2F1ED] max-w-xs">
                                                    <div className="font-bold text-[#F2F1ED] truncate">
                                                        {post.title || "Untitled Post"}
                                                    </div>
                                                    {post.body && (
                                                        <div className="text-[11px] text-[#8B8B8F] line-clamp-1 mt-0.5">
                                                            {post.body}
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="py-3.5 px-4 text-[#8B8B8F]">
                                                    {post.community_name ? (
                                                        <Link href={`/c/${post.community_slug}`} className="hover:text-[#F9F3E9] transition-colors font-medium">
                                                            c/{post.community_slug}
                                                        </Link>
                                                    ) : (
                                                        "Unknown Community"
                                                    )}
                                                </td>
                                                <td className="py-3.5 px-4 text-[#8B8B8F]">
                                                    <div className="flex items-center gap-3 text-[11px]">
                                                        <span>{post.likes || 0} likes</span>
                                                        <span>•</span>
                                                        <span className="flex items-center gap-1">
                                                            <MessageSquare size={11} />
                                                            {post.comment_count || 0}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="py-3.5 px-4">
                                                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border inline-flex items-center gap-1 ${
                                                        post.is_locked
                                                            ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
                                                            : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                                                    }`}>
                                                        {post.is_locked ? <Lock size={10} /> : <Unlock size={10} />}
                                                        {post.is_locked ? "LOCKED / HIDDEN" : "OPEN"}
                                                    </span>
                                                </td>
                                                <td className="py-3.5 px-4 text-right">
                                                    <div className="flex items-center justify-end gap-2">
                                                        <button
                                                            onClick={() => handleTogglePostLocked(post.id, post.is_locked)}
                                                            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all inline-flex items-center gap-1 cursor-pointer ${
                                                                post.is_locked
                                                                    ? "bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300"
                                                                    : "bg-amber-500/20 hover:bg-amber-500/30 text-amber-300"
                                                            }`}
                                                        >
                                                            {post.is_locked ? <Unlock size={12} /> : <Lock size={12} />}
                                                            {post.is_locked ? "Unlock & Restore" : "Lock / Soft Delete"}
                                                        </button>

                                                        <button
                                                            onClick={() => handleDeletePost(post.id, post.title)}
                                                            className="px-3 py-1.5 bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 rounded-full text-xs font-semibold transition-all inline-flex items-center gap-1 cursor-pointer"
                                                        >
                                                            <Trash2 size={12} />
                                                            Delete
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="p-8 text-center text-xs text-[#8B8B8F]">
                                No posts found.
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* TAB 5: REPORTS */}
            {activeTab === "reports" && (
                <div className="bg-[#141416] border border-white/5 rounded-2xl p-8 text-center text-[#8B8B8F]">
                    <ShieldAlert size={36} className="mx-auto mb-3 opacity-40 text-[#F9F3E9]" />
                    <h3 className="text-base font-bold text-[#F2F1ED] mb-1">Reports & Flagged Content Queue</h3>
                    <p className="text-xs text-[#8B8B8F]">
                        Content report moderation queue is ready for report stream integration.
                    </p>
                </div>
            )}

        </div>
    );
}
