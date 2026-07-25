import React, { useState } from "react";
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
import { toast } from "sonner";
import { apiFetchSubscription } from "@/lib/api";
import { Loader2 } from "lucide-react";

export function SubscriptionDialog({
    open,
    onOpenChange,
    community,
    subscriptionPlan,
}) {
    const [isSubscribing, setIsSubscribing] = useState(false);

    const handleSubscribe = async () => {
        if (!community?.id) return;
        setIsSubscribing(true);
        toast.info("Subscription flow initiated", { description: "Redirecting to payment gateway..." });
        
        try {
            const res = await apiFetchSubscription('/subscription/initiate', {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ community_id: community.id })
            });
            
            if (res.ok) {
                const data = await res.json();
                if (data.authorization_url) {
                    window.location.href = data.authorization_url;
                } else {
                    toast.error("Error", { description: "Failed to get authorization URL from payment gateway." });
                    setIsSubscribing(false);
                }
            } else {
                const errData = await res.json().catch(() => ({}));
                toast.error("Action Failed", { description: errData.message || "Could not initiate transaction." });
                setIsSubscribing(false);
            }
        } catch (e) {
            console.error("Subscription error:", e);
            toast.error("Network Error", { description: "Failed to communicate with our servers." });
            setIsSubscribing(false);
        }
    };

    return (
        <AlertDialog open={open} onOpenChange={onOpenChange}>
            <AlertDialogContent className="bg-[#111] border border-white/10 text-white">
                <AlertDialogHeader>
                    <AlertDialogTitle>Join {community?.name || "Community"}</AlertDialogTitle>
                    <AlertDialogDescription className="text-zinc-400">
                        This community requires an active subscription to join. 
                        {subscriptionPlan && (
                            <div className="mt-4 p-4 rounded-2xl bg-white/5 border border-white/10 text-white">
                                <h4 className="font-semibold text-lg">{subscriptionPlan.name}</h4>
                                <div className="mt-2 text-2xl font-bold">
                                    {subscriptionPlan.currency === "NGN" ? "₦" : subscriptionPlan.currency === "USD" ? "$" : subscriptionPlan.currency}
                                    {Number(subscriptionPlan.amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    <span className="text-sm text-zinc-400 font-normal"> / {subscriptionPlan.interval}</span>
                                </div>
                            </div>
                        )}
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel className="bg-transparent border-white/10 hover:bg-white/5 text-white">Cancel</AlertDialogCancel>
                    <AlertDialogAction 
                        className="bg-white text-black hover:bg-zinc-200"
                        disabled={isSubscribing}
                        onClick={(e) => {
                            e.preventDefault();
                            handleSubscribe();
                        }}
                    >
                        {isSubscribing ? <Loader2 size={16} className="animate-spin mr-2" /> : null}
                        Subscribe Now
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
