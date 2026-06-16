import { notFound } from "next/navigation";
import { headers } from "next/headers";
import CommunityClientProfile from "./client.js";

export default async function CommunityPage({ params }) {
    // Next.js 15+ requires awaiting dynamic route params
    const resolvedParams = await params;
    const slugId = resolvedParams.id;

    let community = null;
    let fetchError = null;
    let isMember = false;

    try {
        const reqHeaders = await headers();
        const cookie = reqHeaders.get("cookie");

        const res = await fetch(`${process.env.NEXT_PUBLIC_COMMUNITY_API_URL}/community/${slugId}`, {
            method: "GET",
            headers: {
                "Cookie": cookie || ""
            }
        });
        console.log(res)
        if (!res.ok) {
            if (res.status === 404) {
                return notFound();
            } else if (res.status === 403) {
                community = await res.json();
                isMember = false;
            } else if(res.status == 409) {
                
            }else {
                fetchError = "Failed to load community details.";
            }
        } else {
            community = await res.json();
            isMember = true;
        }
    } catch (err) {
        console.error("Server fetch error:", err);
        fetchError = "Network error occurred.";
    }

    if (fetchError) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[50vh] text-center px-4">
                <h2 className="text-2xl font-bold text-foreground mb-2">Oops!</h2>
                <p className="text-muted-foreground">{fetchError}</p>
                <a href="/" className="mt-6 px-6 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition">
                    Go Home
                </a>
            </div>
        );
    }

    return <CommunityClientProfile initialCommunity={community} isMember={community.is_member} />;
}
