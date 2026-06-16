"use client";

import { useState } from "react";
import { format, formatDistanceToNow } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getWithdrawals } from "./actions";
import { Loader2 } from "lucide-react";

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
            <div className="p-8 text-center border rounded-md bg-card mt-4">
                <p className="text-muted-foreground">No withdrawals requested yet.</p>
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
                const timeString = isRecent ? `${formatDistanceToNow(wDate)} ago` : format(wDate, "MMM d, yyyy h:mm a");

                let badgeVariant = "default";
                let badgeClasses = "";
                if (w.status === "completed") {
                    badgeClasses = "bg-green-500 hover:bg-green-600 text-white";
                } else if (w.status === "failed") {
                    badgeVariant = "destructive";
                } else if (w.status === "processing" || w.status === "pending") {
                    badgeClasses = "bg-yellow-500 hover:bg-yellow-600 text-white";
                }

                return (
                    <div key={w.id} className="p-4 border rounded-md bg-card">
                        <div className="flex justify-between items-start mb-2">
                            <div>
                                <p className="font-medium">{amountFormatted}</p>
                                <p className="text-sm text-muted-foreground">{timeString}</p>
                            </div>
                            <Badge variant={badgeVariant} className={`capitalize ${badgeClasses}`}>
                                {w.status}
                            </Badge>
                        </div>
                        <div className="text-sm">
                            <p className="text-muted-foreground">{w.description}</p>
                            {w.status === "failed" && w.metadata?.failure_reason && (
                                <p className="text-destructive mt-1 text-xs">Reason: {w.metadata.failure_reason}</p>
                            )}
                        </div>
                    </div>
                );
            })}

            {error && <p className="text-sm text-destructive text-center mt-2">{error}</p>}

            {nextCursor && (
                <div className="flex justify-center mt-6">
                    <Button 
                        variant="outline" 
                        onClick={loadMore} 
                        disabled={isLoadingMore}
                    >
                        {isLoadingMore && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Load More
                    </Button>
                </div>
            )}
        </div>
    );
}
