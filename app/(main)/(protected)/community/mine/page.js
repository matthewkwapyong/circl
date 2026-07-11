"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { Plus, Compass, Loader2 } from "lucide-react";
import { useUserCommunitiesStore } from "@/store/userCommunitiesStore";

const colors = ["#CBA88A", "#729B63", "#7BA380", "#E8A341", "#8C9BB3"];

export default function MyCommunitiesPage() {
  const { joinedCommunities, fetchJoinedCommunities, hydrated, isLoading } =
    useUserCommunitiesStore();

  useEffect(() => {
    if (!hydrated) {
      fetchJoinedCommunities();
    }
  }, [fetchJoinedCommunities, hydrated]);

  return (
    <div className="mx-auto max-w-[820px] pt-8 pb-24 w-full px-4 sm:px-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-serif text-2xl font-bold tracking-tight text-[#F9F3E9]">
            Communities
          </h1>
          <p className="text-xs text-white/40 mt-1 uppercase tracking-wider">
            Communities you've joined
          </p>
        </div>
        <Link
          href="/create-community"
          className="flex items-center gap-1.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 px-3.5 py-2 text-[13px] font-semibold text-white transition-all cursor-pointer active:scale-95"
        >
          <Plus size={16} /> Create
        </Link>
      </div>

      {/* Content */}
      {isLoading && joinedCommunities.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-white/30">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      ) : joinedCommunities.length > 0 ? (
        <div className="flex flex-col gap-3">
          {joinedCommunities.map((c, index) => {
            const fallbackColor = colors[index % colors.length];
            const initials = c.community_name?.substring(0, 2).toUpperCase() || "CO";

            return (
              <Link
                key={c.community_slug}
                href={`/c/${c.community_slug}`}
                className="group flex items-center justify-between rounded-2xl bg-white/[0.02] border border-white/5 hover:border-white/10 hover:bg-white/[0.04] p-4 transition-all cursor-pointer"
              >
                <div className="flex items-center gap-4 min-w-0">
                  {/* Community Avatar */}
                  <div
                    className="h-12 w-12 rounded-2xl overflow-hidden flex items-center justify-center shrink-0 text-sm font-bold text-white/90"
                    style={{ background: fallbackColor }}
                  >
                    <img
                      src={c.community_avatar_url}
                      onError={(e) => {
                        e.target.style.display = "none";
                        e.target.parentElement.innerText = initials;
                      }}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-semibold text-white/90 truncate group-hover:text-white transition-colors">
                      {c.community_name}
                    </h2>
                    <p className="text-[12px] text-white/40 mt-0.5 truncate">
                      c/{c.community_slug}
                    </p>
                  </div>
                </div>

                <div className="text-[11px] font-bold text-white/30 uppercase tracking-widest px-2.5 py-1 rounded-full border border-white/5 group-hover:border-white/10 group-hover:text-white/60 transition-all">
                  Open
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center text-center py-16 px-4 bg-white/[0.01] border border-dashed border-white/10 rounded-3xl">
          <div className="h-12 w-12 rounded-full bg-white/5 flex items-center justify-center text-white/40 mb-4">
            <Compass size={22} />
          </div>
          <h3 className="font-serif text-lg font-bold text-[#F9F3E9]">
            No communities yet
          </h3>
          <p className="text-[13px] text-white/40 mt-1 max-w-[280px] leading-relaxed">
            Find interesting discussions, protocols, and networks by exploring active communities.
          </p>
          <Link
            href="/explore"
            className="mt-5 inline-flex items-center justify-center bg-[#F9F3E9] hover:bg-[#EDE5D5] text-[#18181B] text-[13px] font-bold rounded-xl px-5 py-2.5 transition-all cursor-pointer active:scale-95"
          >
            Explore Communities
          </Link>
        </div>
      )}
    </div>
  );
}
