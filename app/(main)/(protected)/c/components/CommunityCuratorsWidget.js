"use client";

import React, { useState, useEffect } from "react";
import { apiFetchCommunity } from "@/lib/api";
import ImageWithFallback from "@/components/ImageWithFallback";
export function CommunityCuratorsWidget({ community }) {
    const [curators, setCurators] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchCurators = async () => {
            try {
                // Fetch members to locate owners
                const res = await apiFetchCommunity(`/community/${community.id}/members?limit=50`);
                if (res.ok) {
                    const data = await res.json();
                    // Filter members that are explicitly owners
                    const owners = (data.data || []).filter(member => member.role === "owner");
                    setCurators(owners);
                }
            } catch (err) {
                console.error("Failed to fetch curators:", err);
            } finally {
                setIsLoading(false);
            }
        };

        if (community?.id) {
            fetchCurators();
        }
    }, [community?.id]);

    if (isLoading) {
        return (
            <div className="bg-[#1c1c1c] border border-white/5 rounded-xl p-5 shadow-sm mt-2">
                <h3 className="text-[11px] font-bold text-white/40 uppercase tracking-widest mb-4">Curators</h3>
                <div className="animate-pulse flex flex-col gap-4">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-white/5"></div>
                        <div className="h-3 w-20 bg-white/5 rounded"></div>
                    </div>
                </div>
            </div>
        );
    }

    if (curators.length === 0) return null;

    return (
        <div className="bg-[#1c1c1c] border border-white/5 rounded-2xl p-5 shadow-sm mt-2">
            <h3 className="text-[11px] font-bold text-white/40 uppercase tracking-widest mb-4">Curators</h3>
            
            <div className="flex flex-col gap-4">
                {curators.map((curator) => (
                    <div key={curator.user_id} className="flex items-center gap-3 group cursor-pointer hover:bg-white/5 p-1 -m-1 rounded-lg transition-colors">
                        <div className="w-8 h-8 rounded-full bg-[#111111] border border-[#111111]  overflow-hidden flex items-center justify-center text-[10px] text-white/80 font-bold uppercase shrink-0">
                            <ImageWithFallback src={curator.avatar_url} fallbackSrc="/fallback-avatar.svg" alt={curator.username} width={24} height={24} className="rounded-full object-cover" />
                        </div>
                        <span className="text-[13px] font-medium text-white/80 group-hover:text-white transition-colors truncate">
                            {curator.username}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}
