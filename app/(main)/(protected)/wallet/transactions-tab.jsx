"use client";

import { useState } from "react";
import { format, formatDistanceToNow } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getTransactions } from "./actions";
import { Loader2 } from "lucide-react";

export default function TransactionsTab({ initialTransactions, initialNextCursor }) {
    const [transactions, setTransactions] = useState(initialTransactions || []);
    const [nextCursor, setNextCursor] = useState(initialNextCursor);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [error, setError] = useState(null);

    const loadMore = async () => {
        if (!nextCursor) return;
        try {
            setIsLoadingMore(true);
            setError(null);
            const res = await getTransactions(nextCursor);
            setTransactions(prev => [...prev, ...res.data]);
            setNextCursor(res.next_cursor);
        } catch (err) {
            setError(err.message);
        } finally {
            setIsLoadingMore(false);
        }
    };

    if (transactions.length === 0) {
        return (
            <div className="p-8 text-center border rounded-md bg-card mt-4">
                <p className="text-muted-foreground">No transactions found.</p>
            </div>
        );
    }

    return (
        <div className="mt-4 space-y-4">
            {transactions.map((tx) => {
                const amountFormatted = new Intl.NumberFormat('en-NG', {
                    style: 'currency',
                    currency: tx.currency || 'NGN',
                }).format(tx.amount);
                
                const txDate = new Date(tx.created_at);
                // Relative time if within 2 days, absolute otherwise
                const isRecent = Date.now() - txDate.getTime() < 2 * 24 * 60 * 60 * 1000;
                const timeString = isRecent ? `${formatDistanceToNow(txDate)} ago` : format(txDate, "MMM d, yyyy h:mm a");

                const isCredit = tx.type_ === "credit" || tx.type === "credit";
                const amountColor = isCredit ? "text-green-600 dark:text-green-500" : "text-red-600 dark:text-red-500";
                const amountPrefix = isCredit ? "+" : "-";

                // Extract category from metadata if available
                let category = "Transaction";
                if (tx.metadata && tx.metadata.category) {
                    category = tx.metadata.category.replace("_", " ");
                }

                return (
                    <div key={tx.id} className="flex justify-between items-center p-4 border rounded-md bg-card">
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <Badge variant="outline" className="capitalize text-[10px] h-5">{category}</Badge>
                                <span className="text-sm font-medium">{tx.description}</span>
                            </div>
                            <p className="text-xs text-muted-foreground">{timeString}</p>
                        </div>
                        <div className={`font-bold ${amountColor}`}>
                            {amountPrefix}{amountFormatted}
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
