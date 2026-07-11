"use client";

import { useState } from "react";
import { format, formatDistanceToNow } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getWithdrawals } from "./actions";
import { Loader2, ArrowUpRight } from "lucide-react";

export default function WithdrawalsTab({ initialWithdrawals, initialNextCursor }) {
    const [withdrawals, setWithdrawals] = useState(initialWithdrawals || []);
    const [nextCursor, setNextCursor] = useState(initialNextCursor);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [error, setError] = useState(null);

    const loadMore = async () => {
        if (!nextCursor) return;
        try {
            setIsLoadingMore(true);
            setError(null);
            const res = await getWithdrawals(nextCursor);
            setWithdrawals(prev => [...prev, ...res.data]);
            setNextCursor(res.next_cursor);
        } catch (err) {
            setError(err.message);
        } finally {
            setIsLoadingMore(false);
        }
    };

    if (withdrawals.length === 0) {
        return (
            <div className="p-12 text-center border border-white/5 rounded-2xl bg-[#131313] mt-4">
                <p className="text-white/50 text-sm">No withdrawals requested yet.</p>
            </div>
        );
    }

    return (
        <div className="mt-4 space-y-4">
            {withdrawals.map((w) => {
                const amountFormatted = new Intl.NumberFormat('en-NG', {
                    style: 'currency',
                    currency: w.currency || 'NGN',
                }).format(w.amount);
                
                const wDate = new Date(w.created_at);
                const isRecent = Date.now() - wDate.getTime() < 2 * 24 * 60 * 60 * 1000;
                const timeString = isRecent ? `about ${formatDistanceToNow(wDate)} ago` : format(wDate, "MMM d, yyyy h:mm a");

                let badgeVariant = "outline";
                let badgeClasses = "bg-transparent border-white/10 text-white/60 uppercase text-[9px] font-bold tracking-widest px-2 py-0.5 rounded-full";
                
                if (w.status === "completed") {
                    badgeClasses = "bg-green-500/20 border-green-500/30 text-green-400 uppercase text-[9px] font-bold tracking-widest px-2 py-0.5 rounded-full";
                } else if (w.status === "failed") {
                    badgeClasses = "bg-red-500/20 border-red-500/30 text-red-400 uppercase text-[9px] font-bold tracking-widest px-2 py-0.5 rounded-full";
                } else if (w.status === "processing" || w.status === "pending") {
                    badgeClasses = "bg-yellow-500/20 border-yellow-500/30 text-yellow-400 uppercase text-[9px] font-bold tracking-widest px-2 py-0.5 rounded-full";
                }

                return (
                    <div key={w.id} className="flex justify-between items-center p-5 mb-4 border border-white/5 rounded-2xl bg-[#131313] hover:bg-[#1a1a1a] transition-colors">
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-full border border-white/10 bg-white/5 flex items-center justify-center shrink-0">
                                <ArrowUpRight size={16} className="text-white/50" />
                            </div>
                            
                            <div>
                                <div className="flex items-center gap-3 mb-1">
                                    <Badge variant={badgeVariant} className={badgeClasses}>{w.status}</Badge>
                                    <span className="text-sm font-bold text-white font-serif tracking-wide">{w.description}</span>
                                </div>
                                <div className="flex flex-col gap-0.5 mt-0.5">
                                    <p className="text-[12px] text-white/50 font-medium">{timeString}</p>
                                    {w.status === "failed" && w.metadata?.failure_reason && (
                                        <p className="text-[11px] text-red-400">Reason: {w.metadata.failure_reason}</p>
                                    )}
                                </div>
                            </div>
                        </div>
                        <div className="font-bold text-[15px] tracking-wide text-white">
                            {amountFormatted}
                        </div>
                    </div>
                );
            })}

            {error && <p className="text-sm text-destructive text-center mt-2">{error}</p>}

            {nextCursor && (
                <div className="flex justify-center mt-8">
                    <Button 
                        variant="outline" 
                        onClick={loadMore} 
                        disabled={isLoadingMore}
                        className="rounded-full bg-transparent border-white/10 text-white hover:bg-white/5 px-8 h-10 text-xs tracking-widest font-bold uppercase transition-colors"
                    >
                        {isLoadingMore ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Load More"}
                    </Button>
                </div>
            )}
        </div>
    );
}
