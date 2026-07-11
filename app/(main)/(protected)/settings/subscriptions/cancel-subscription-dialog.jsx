"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { cancelSubscription } from "./actions";

export default function CancelSubscriptionDialog({ subscription }) {
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();

    const handleCancel = async () => {
        try {
            setIsLoading(true);
            await cancelSubscription(subscription.id);
            toast.success("Subscription cancelled successfully.");
            router.refresh();
        } catch (error) {
            toast.error(error.message || "Failed to cancel subscription.");
        } finally {
            setIsLoading(false);
        }
    };

    const endDateFormatted = format(new Date(subscription.current_period_end), "MMMM d, yyyy");

    return (
        <AlertDialog>
            <AlertDialogTrigger asChild>
                <Button  size="sm" className="text-destructive border-destructive hover:bg-destructive/10 h-10 bg-white/5 border border-white/10 text-white hover:bg-white/10 hover:text-white rounded-xl">
                        
                    Cancel Subscription
                </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className=" shadow-2xl shadow-black/80">
                <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This action will cancel your active subscription to <strong>{subscription.community_name}</strong>.
                        You will keep access until {endDateFormatted}.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel disabled={isLoading}>Never mind</AlertDialogCancel>
                    <AlertDialogAction 
                        onClick={(e) => {
                            e.preventDefault();
                            handleCancel();
                        }}
                        disabled={isLoading}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    >
                        {isLoading ? "Cancelling..." : "Confirm Cancel"}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
