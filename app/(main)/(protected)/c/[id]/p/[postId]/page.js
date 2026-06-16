import SinglePostClient from "./client";
import { apiFetch } from "@/lib/api"; // Note: this runs on server, requires auth token manually if needed, but since we rely on client hydration, we can just pass params to client.

export default async function SinglePostPage({ params }) {
    let p = await params
    return (
        <SinglePostClient communityId={p.id} postId={p.postId} />
    );
}
