import { getMySubscriptions } from "./actions";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from "date-fns";
import CancelSubscriptionDialog from "./cancel-subscription-dialog";

export const metadata = {
  title: "My Subscriptions",
};

export default async function SubscriptionsPage() {
    let subscriptions = [];
    let error = null;

    try {
        subscriptions = await getMySubscriptions();
    } catch (err) {
        console.error(err)
        error = err.message;
    }

    return (
        <div className="p-8 max-w-4xl mx-auto w-full">
            <h1 className="text-3xl font-bold mb-8">My Subscriptions</h1>

            {error && (
                <div className="bg-destructive/15 text-destructive p-4 rounded-md mb-6">
                    <p>Failed to load subscriptions: {error}</p>
                </div>
            )}

            {!error && subscriptions.length === 0 && (
                <Card>
                    <CardContent className="flex flex-col items-center justify-center p-12 text-center">
                        <p className="text-muted-foreground mb-4">You don't have any subscriptions yet.</p>
                    </CardContent>
                </Card>
            )}

            {!error && subscriptions.length > 0 && (
                <div className="grid gap-6">
                    {subscriptions.map((sub) => {
                        const priceFormatted = new Intl.NumberFormat('en-NG', {
                            style: 'currency',
                            currency: 'NGN',
                        }).format(sub.amount);

                        const renewalDate = new Date(sub.current_period_end);

                        let badgeClasses = "";
                        let badgeVariant = "default";

                        if (sub.status === "active") {
                            badgeVariant = "default";
                            badgeClasses = "bg-green-500 hover:bg-green-600 text-white border-transparent";
                        } else if (sub.status === "cancelled") {
                            badgeVariant = "default";
                            badgeClasses = "bg-yellow-500 hover:bg-yellow-600 text-white border-transparent";
                        } else if (sub.status === "expired") {
                            badgeVariant = "destructive";
                        } else if (sub.status === "past_due") {
                            badgeVariant = "default";
                            badgeClasses = "bg-orange-500 hover:bg-orange-600 text-white border-transparent";
                        }

                        return (
                            <Card key={sub.id} className={"border border-white/5"}>
                                <CardHeader className="flex flex-row items-center justify-between pb-1 ">
                                    <div>
                                        {/* <CardTitle className="text-2xl">{sub.community_name}</CardTitle> */}
                                        <CardDescription className="mt-1 text-xl">{sub.plan_name || 'Standard Plan'}</CardDescription>
                                    </div>
                                    <div className=" capitalize flex items-center justify-center rounded  h-6 bg-[#73efa582] px-3  shadow-2xl shadow-black/80">
                                        {sub.status.replace("_", " ")}
                                    </div>
                                    {/* <Badge variant={badgeVariant} className={`capitalize ${badgeClasses}`}>
                                        {sub.status.replace("_", " ")}
                                    </Badge> */}
                                </CardHeader>
                                <CardContent className="pt-6">
                                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
                                        <div>
                                            <p className="text-3xl font-bold">
                                                {priceFormatted}
                                                <span className="text-base font-normal text-muted-foreground">/{sub.interval}</span>
                                            </p>
                                            <p className="text-sm text-muted-foreground mt-2">
                                                {sub.status === "cancelled" ? "Access ends: " : "Renews on: "}
                                                <span className="font-medium text-foreground">{format(renewalDate, "MMMM d, yyyy")}</span>
                                            </p>
                                        </div>
                                        {sub.status === "active" && (
                                            <CancelSubscriptionDialog subscription={sub} />
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
