"use server";

import { internalFetch } from "@/lib/internal-fetch";
import { cookies } from "next/headers";

export async function getMySubscriptions() {
    const cookieStore = await cookies();
    const token = cookieStore.get("access_token");

    const response = await internalFetch(`${process.env.NEXT_PUBLIC_SUBSCRIPTION_API_URL}/subscription/my`, {
        method: "GET",
        headers: {
            "Authorization": `Bearer ${token?.value}`,
        },
    });

    if (!response.ok) {
        throw new Error("Failed to fetch subscriptions");
    }

    return await response.json();
}

export async function cancelSubscription(subscriptionId) {
    const cookieStore = await cookies();
    const token = cookieStore.get("access_token");

    const response = await internalFetch(`${process.env.NEXT_PUBLIC_SUBSCRIPTION_API_URL}/subscription/${subscriptionId}/cancel`, {
        method: "POST",
        headers: {
            "Authorization": `Bearer ${token?.value}`,
        },
    });
    console.log(response)    
    if (!response.ok) {
        throw new Error("Failed to cancel subscription");
    }

    return await response.json();
}
