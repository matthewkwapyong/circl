"use client";

import React, { useState, useEffect } from "react";
import { Loader2, User, MoreVertical, Shield, UserMinus, UserCheck } from "lucide-react";
import { toast } from "sonner";
import { apiFetchCommunity } from "@/lib/api";
import { 
    DropdownMenu, 
    DropdownMenuContent, 
    DropdownMenuItem, 
    DropdownMenuTrigger, 
    DropdownMenuSub, 
    DropdownMenuSubTrigger, 
    DropdownMenuSubContent, 
    DropdownMenuPortal,
    DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import Image from "next/image";

export function Members({ community }) {
    const [members, setMembers] = useState([]);
    const [nextCursor, setNextCursor] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [filter, setFilter] = useState("all");

    const currentUserRole = community?.role || 'member';
    const isCurrentUserOwner = currentUserRole === 'owner';
    const isCurrentUserModerator = currentUserRole === 'moderator' || currentUserRole === 'admin';

    const fetchMembers = async (cursor = null) => {
        try {
            const params = new URLSearchParams();
            params.set("limit", "20");
            if (cursor) {
                params.set("cursor", cursor);
            }

            // Based on user spelling: /community/{id}/members (fallback to memebers if it was a literal API endpoint)
            const res = await apiFetchCommunity(`/community/${community.id}/members?${params.toString()}`);
            if (res.ok) {
                const data = await res.json();
                if (cursor) {
                    setMembers((prev) => [...prev, ...(data.data || [])]);
                } else {
                    setMembers(data.data || []);
                }
                setNextCursor(data.next_cursor || null);
            } else {
                // If it 404s due to spelling "memebers", gracefully fallback error
                if (res.status === 404) {
                    toast.error("Endpoint Not Found", { description: "Could not find the members endpoint." });
                } else {
                    toast.error("Failed to load members", { description: "The server responded with an error." });
                }
            }
        } catch (err) {
            console.error("Failed to fetch members", err);
            toast.error("Network Error", { description: "Could not load members." });
        } finally {
            setIsLoading(false);
            setIsLoadingMore(false);
        }
    };

    useEffect(() => {
        setIsLoading(true);
        fetchMembers();
    }, [community.id]);

    const handleLoadMore = () => {
        if (!nextCursor || isLoadingMore) return;
        setIsLoadingMore(true);
        fetchMembers(nextCursor);
    };

    const handleRemoveMember = async (memberUserId) => {
        if (!window.confirm("Are you sure you want to remove this member?")) return;
        try {
            const res = await apiFetchCommunity(`/community/${community.id}/members/${memberUserId}`, {
                method: "DELETE"
            });
            if (res.ok) {
                toast.success("Member Removed", { description: "The member has been removed from the community." });
                setMembers(prev => prev.filter(m => m.user_id !== memberUserId));
            } else {
                const errData = await res.json().catch(() => ({}));
                toast.error("Action Failed", { description: errData.message || "Failed to remove member." });
            }
        } catch (err) {
            toast.error("Network Error", { description: "Could not remove member." });
        }
    };

    const handleChangeRole = async (memberUserId, newRole) => {
        try {
            const res = await apiFetchCommunity(`/community/${community.id}/members/role`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ 
                    member_user_id: memberUserId, 
                    role: newRole 
                })
            });
            if (res.ok) {
                toast.success("Role Updated", { description: `The member's role has been changed to ${newRole}.` });
                setMembers(prev => prev.map(m => m.user_id === memberUserId ? { ...m, role: newRole } : m));
            } else {
                const errData = await res.json().catch(() => ({}));
                toast.error("Action Failed", { description: errData.message || "Failed to change role." });
            }
        } catch (err) {
            toast.error("Network Error", { description: "Could not change role." });
        }
    };

    const handleAcceptRequest = async (memberUserId) => {
        try {
            const res = await apiFetchCommunity(`/community/${community.id}/members/${memberUserId}/accept`, {
                method: "PUT",
            });
            if (res.ok) {
                toast.success("Request Accepted", { description: "The user is now a member of the community." });
                setMembers(prev => prev.map(m => m.user_id === memberUserId ? { ...m, state: "joined" } : m));
            } else {
                const errData = await res.json().catch(() => ({}));
                toast.error("Action Failed", { description: errData.message || "Failed to accept request." });
            }
        } catch (err) {
            toast.error("Network Error", { description: "Could not accept request." });
        }
    };

    if (isLoading) {
        return (
            <div className="w-full flex justify-center py-12 mt-8">
                <Loader2 className="animate-spin text-muted-foreground" size={32} />
            </div>
        );
    }

    if (members.length === 0) {
        return (
            <div className="mt-8 p-12 border-2 border-dashed border-border rounded-xl flex flex-col items-center justify-center text-center text-muted-foreground bg-muted/10">
                <User className="h-10 w-10 opacity-30 mb-4" />
                <h4 className="font-semibold text-foreground text-lg">No members found</h4>
                <p className="text-sm max-w-xs mt-1">This community currently has no members to display.</p>
            </div>
        );
    }

    const sortedMembers = [...members].sort((a, b) => {
        const getRank = (role) => {
            if (role === 'owner') return 1;
            if (role === 'moderator' || role === 'admin') return 2;
            return 3;
        };
        return getRank(a.role) - getRank(b.role);
    });

    const displayedMembers = sortedMembers.filter(member => {
        if (filter === 'all') return true;
        if (filter === 'moderators') return member.role === 'moderator' || member.role === 'admin';
        if (filter === 'members') return member.role === 'member' && member.state !== 'pending';
        if (filter === 'pending') return member.state === 'pending';
        return true;
    });

    return (
        <div className="mt-8 space-y-6">
            <div>
                <h3 className="text-lg font-semibold px-1 mb-4">Community Members ({community.member_count || members.length})</h3>
                
                {(isCurrentUserOwner || isCurrentUserModerator) && (
                    <div className="flex items-center gap-2 overflow-x-auto pb-3 h-14 px-2 scrollbar-none">
                        {['all', 'moderators', 'members', 'pending'].map(f => (
                            <button 
                                key={f}
                                onClick={() => setFilter(f)}
                                className={`px-4 py-1.5 text-xs font-bold tracking-wide rounded-full capitalize whitespace-nowrap transition-all outline-none focus:ring-2 focus:ring-primary/50 ${filter === f ? 'bg-primary text-primary-foreground shadow-sm scale-[1.02]' : 'bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground'}`}
                            >
                                {f}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            <div className="flex flex-col space-y-3">
                {displayedMembers.map((member) => {
                    const isTargetOwner = member.role === 'owner';
                    const isTargetModerator = member.role === 'moderator' || member.role === 'admin';
                    
                    // Guard Clauses for Management Capabilities
                    let canManage = false;
                    if (isCurrentUserOwner && !isTargetOwner) {
                        canManage = true; // Owners can manage anyone but themselves
                    } else if (isCurrentUserModerator && !isTargetOwner && !isTargetModerator) {
                        canManage = true; // Mods can only manage standard members
                    }

                    return (
                        <div key={member.user_id} className="flex items-center p-4 border border-border rounded-xl bg-card gap-4 shadow-sm hover:border-primary/20 transition-colors">
                            <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center shrink-0">
                                <Image src={member.avatar_url} alt={member.username} width={48} height={48} className="rounded-full" />
                                {/* <User className="text-muted-foreground w-6 h-6" /> */}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="font-semibold text-foreground truncate text-sm">
                                    {member.username}
                                </p>
                                <div className="flex items-center gap-2 mt-1">
                                    <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md ${
                                        member.role === 'owner' ? 'bg-primary text-primary-foreground' : 
                                        (member.role === 'moderator' || member.role === 'admin') ? 'bg-blue-500/10 text-blue-500' : 'bg-muted text-muted-foreground'
                                    }`}>
                                        {member.role}
                                    </span>
                                    {member.state === 'pending' && (
                                        <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md bg-purple-500/10 text-purple-500">
                                            Pending
                                        </span>
                                    )}
                                </div>
                            </div>
                            
                            {canManage && (
                                <div className="shrink-0 relative">
                                    <DropdownMenu>
                                        <DropdownMenuTrigger className="h-9 w-9 flex items-center justify-center rounded-lg border border-transparent hover:border-border hover:bg-muted text-muted-foreground hover:text-foreground transition-all outline-none focus:ring-2 focus:ring-primary/50">
                                            <MoreVertical size={18} />
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end" className="w-56 border-border rounded-xl shadow-lg">
                                            {member.state === 'pending' && (
                                                <>
                                                    <DropdownMenuItem 
                                                        className="text-green-600 focus:bg-green-500/10 focus:text-green-700 font-medium cursor-pointer py-2.5 rounded-lg"
                                                        onClick={() => handleAcceptRequest(member.user_id)}
                                                    >
                                                        <UserCheck size={16} className="mr-2.5" />
                                                        Accept Request
                                                    </DropdownMenuItem>
                                                    <DropdownMenuSeparator className="bg-border" />
                                                </>
                                            )}

                                            {isCurrentUserOwner && (
                                                <>
                                                    <DropdownMenuSub>
                                                        <DropdownMenuSubTrigger className="py-2.5 rounded-lg cursor-pointer font-medium">
                                                            <Shield size={16} className="mr-2" />
                                                            Change Role
                                                        </DropdownMenuSubTrigger>
                                                        <DropdownMenuPortal>
                                                            <DropdownMenuSubContent className="rounded-xl border-border shadow-lg">
                                                                {isTargetModerator ? (
                                                                    <DropdownMenuItem className="py-2.5 rounded-lg cursor-pointer font-medium" onClick={() => handleChangeRole(member.user_id, "member")}>
                                                                        Change to Member
                                                                    </DropdownMenuItem>
                                                                ) : (
                                                                    <DropdownMenuItem className="py-2.5 rounded-lg cursor-pointer font-medium" onClick={() => handleChangeRole(member.user_id, "moderator")}>
                                                                        Change to Moderator
                                                                    </DropdownMenuItem>
                                                                )}
                                                            </DropdownMenuSubContent>
                                                        </DropdownMenuPortal>
                                                    </DropdownMenuSub>
                                                    <DropdownMenuSeparator className="bg-border" />
                                                </>
                                            )}
                                            
                                            <DropdownMenuItem 
                                                className="text-red-500 focus:bg-red-500/10 focus:text-red-600 font-medium cursor-pointer py-2.5 rounded-lg"
                                                onClick={() => handleRemoveMember(member.user_id)}
                                            >
                                                <UserMinus size={16} className="mr-2.5" />
                                                Remove from Community
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {nextCursor && (
                <div className="flex justify-center pt-6">
                    <button 
                        onClick={handleLoadMore}
                        disabled={isLoadingMore}
                        className="px-6 py-2.5 bg-muted hover:bg-muted/80 text-foreground text-sm font-medium rounded-xl transition-colors flex items-center gap-2 disabled:opacity-50"
                    >
                        {isLoadingMore && <Loader2 size={16} className="animate-spin" />}
                        Load More
                    </button>
                </div>
            )}
        </div>
    );
}
