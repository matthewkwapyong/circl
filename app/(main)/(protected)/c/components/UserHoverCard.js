"use client";
import React, { useState, useEffect } from "react";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import { apiFetch } from "@/lib/api";

export function UserHoverCard({ userId, children }) {
    const [userData, setUserData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [open, setOpen] = useState(false);

    useEffect(() => {
        if (open && !userData && !loading && userId) {
            setLoading(true);
            apiFetch(`/user/${userId}`)
                .then((res) => {
                    if (res.ok) {
                        return res.json();
                    }
                    throw new Error("Failed to load user");
                })
                .then((data) => setUserData(data))
                .catch((e) => console.error(e))
                .finally(() => setLoading(false));
        }
    }, [open, userId, userData, loading]);

    if (!userId) return <>{children}</>;

    return (
        <HoverCard onOpenChange={setOpen}>
            <HoverCardTrigger asChild>
                <div className="inline-flex cursor-pointer">{children}</div>
            </HoverCardTrigger>
            <HoverCardContent className="w-80 bg-[#181818] border border-[rgba(255,255,255,0.06)] text-white p-4" align="start">
                {loading && !userData ? (
                    <div className="flex items-center justify-center h-20 text-[#8B8B8F]">
                        <span className="text-sm">Loading...</span>
                    </div>
                ) : userData ? (
                    <div className="flex gap-4">
                        <div className="w-14 h-14 rounded-full overflow-hidden bg-[#262626] shrink-0 border border-white/10 flex items-center justify-center text-sm font-bold">
                            <img
                                src={`https://pub-b4125e9bb502433a832d463d7a6f5ac9.r2.dev/profiles/${userData.id}`}
                                alt={userData.username}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                    e.target.style.display = "none";
                                    e.target.parentElement.innerText = userData.username?.substring(0, 2).toUpperCase() || "";
                                }}
                            />
                        </div>
                        <div className="flex flex-col">
                            <span className="font-semibold text-base leading-tight">
                                {userData.firstname} {userData.lastname}
                            </span>
                            <span className="text-[#8B8B8F] text-sm mt-0.5">@{userData.username}</span>
                            <div className="mt-3 text-xs text-[#8B8B8F] font-medium">
                                Joined {new Date(userData.created_at).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="text-sm text-[#8B8B8F]">Could not load user profile</div>
                )}
            </HoverCardContent>
        </HoverCard>
    );
}
