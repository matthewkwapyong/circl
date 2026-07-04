"use client";

import { useState } from "react";
import { format, formatDistanceToNow } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getTransactions } from "./actions";
import { Loader2, ArrowDownLeft, ArrowUpRight } from "lucide-react";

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
            <div className="p-12 text-center border border-white/5 rounded-2xl bg-[#131313] mt-4">
                <p className="text-white/50 text-sm">No transactions found.</p>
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
                const isRecent = Date.now() - txDate.getTime() < 2 * 24 * 60 * 60 * 1000;
                const timeString = isRecent ? `about ${formatDistanceToNow(txDate)} ago` : format(txDate, "MMM d, yyyy h:mm a");

                const isCredit = tx.type_ === "credit" || tx.type === "credit";
                const amountColor = isCredit ? "text-[#73efa5]" : "text-red-400";
                const amountPrefix = isCredit ? "+" : "-";

                let category = "Transaction";
                if (tx.metadata && tx.metadata.category) {
                    category = tx.metadata.category.replace("_", " ");
                }

                return (
                    <div key={tx.id} className="flex justify-between items-center p-5 mb-4 border border-white/5 rounded-2xl bg-[#131313] hover:bg-[#1a1a1a] transition-colors">
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-full border border-white/10 bg-white/5 flex items-center justify-center shrink-0">
                                {isCredit ? <ArrowDownLeft size={16} className="text-[#73efa5]" /> : <ArrowUpRight size={16} className="text-red-400" />}
                            </div>
                            
                            <div>
                                <div className="flex items-center gap-3 mb-1">
                                    <Badge variant="outline" className="uppercase text-[9px] font-bold tracking-widest text-white/60 border-white/10 bg-transparent px-2 py-0.5 rounded-full">{category}</Badge>
                                    <span className="text-sm font-bold text-white font-serif tracking-wide">{tx.description}</span>
                                </div>
                                <p className="text-[12px] text-white/50 font-medium">{timeString}</p>
                            </div>
                        </div>
                        <div className={`font-bold text-[15px] tracking-wide ${amountColor}`}>
                            {amountPrefix}{amountFormatted}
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
