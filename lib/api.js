'use client'
export async function apiGet(path) {
	const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}${path}`, {
		method: "GET",
		headers: { "Content-Type": "application/json" },
		credentials: "include",
	});
	const data = await res.json();
	if (!res.ok) {
		throw new Error(data.message || `API Error: ${res.status}`);
	}
	return data;
}

export async function apiPost(path, options) {
	const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}${path}`, { ...options });
	return res
}

import { toast } from "sonner";

async function handleSuspendedResponse(res) {
	if (res && res.status === 403) {
		try {
			const clone = res.clone();
			const data = await clone.json();
			if (data?.error === "USER_SUSPENDED" || data?.message?.toLowerCase().includes("suspended")) {
				toast.error("You cannot perform this action because your account is suspended.");
			}
		} catch (e) {}
	}
	return res;
}

export async function apiFetch(path, options) {
	let res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}${path}`, {
		...options,
		credentials: "include",
	});

	if (res.status === 401 || res.status === 400) {
		await fetch("/refresh", { method: "GET", credentials: "include" });

		res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}${path}`, {
			...options,
			credentials: "include",
		});
	}
	await handleSuspendedResponse(res);
	return res;
}

export async function apiFetchCommunity(path, options) {
	let res = await fetch(`${process.env.NEXT_PUBLIC_COMMUNITY_API_URL}${path}`, {
		...options,
		credentials: "include",
	});

	if (res.status === 401 || res.status === 400) {
		await fetch("/refresh", { method: "GET", credentials: "include" });

		res = await fetch(`${process.env.NEXT_PUBLIC_COMMUNITY_API_URL}${path}`, {
			...options,
			credentials: "include",
		});
	}
	await handleSuspendedResponse(res);
	return res;
}
export async function apiFetchSubscription(path, options) {
	let res = await fetch(`${process.env.NEXT_PUBLIC_SUBSCRIPTION_API_URL}${path}`, {
		...options,
		credentials: "include",
	});

	if (res.status === 401 || res.status === 400) {
		await fetch("/refresh", { method: "GET", credentials: "include" });

		res = await fetch(`${process.env.NEXT_PUBLIC_SUBSCRIPTION_API_URL}${path}`, {
			...options,
			credentials: "include",
		});
	}
	await handleSuspendedResponse(res);
	return res;
}
export async function apiFetchNotification(path, options) {
	let res = await fetch(`${process.env.NEXT_PUBLIC_NOTIFICATION_API_URL}${path}`, {
		...options,
		credentials: "include",
	});

	if (res.status === 401 || res.status === 400) {
		await fetch("/refresh", { method: "GET", credentials: "include" });

		res = await fetch(`${process.env.NEXT_PUBLIC_NOTIFICATION_API_URL}${path}`, {
			...options,
			credentials: "include",
		});
	}
	await handleSuspendedResponse(res);
	return res;
}



export async function votePost({ communitySlug, postId, action }) {
  const path = `/community/posts/${communitySlug}/${postId}/vote/${action}`;
  const res = await apiFetchCommunity(path, { method: "POST" });
  if (!res.ok) {
    const data = await res.json();
    throw new Error(data.message || `Vote error: ${res.status}`);
  }
  return res.json();
}

export async function fetchComments(slug, postId, cursor, limit = 20) {
    const url = `/community/posts/${slug}/${postId}/comments?limit=${limit}${cursor ? `&cursor=${cursor}` : ''}`;
    return apiFetchCommunity(url);
}

export async function fetchReplies(slug, postId, parentId, cursor, limit = 10) {
    const url = `/community/posts/${slug}/${postId}/comments/${parentId}/replies?limit=${limit}${cursor ? `&cursor=${cursor}` : ''}`;
    return apiFetchCommunity(url);
}

export async function createComment(slug, postId, data) {
    return apiFetchCommunity(`/community/posts/${slug}/${postId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
    });
}

export async function deleteComment(slug, postId, commentId) {
    return apiFetchCommunity(`/community/posts/${slug}/${postId}/comments/${commentId}`, {
        method: "DELETE",
    });
}

export async function updateComment(slug, postId, commentId, data) {
    return apiFetchCommunity(`/community/posts/${slug}/${postId}/comments/${commentId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
    });
}

export async function voteComment(slug, postId, commentId, action) {
    return apiFetchCommunity(`/community/posts/${slug}/${postId}/comments/${commentId}/vote/${action}`, {
        method: "POST",
    });
}

// Notification API
export async function fetchNotifications(cursor = null, limit = 20) {
    const url = `/notifications?limit=${limit}${cursor ? `&cursor=${cursor}` : ''}`;
    return apiFetchNotification(url);
}

export async function fetchUnreadCount() {
    return apiFetchNotification(`/notifications/unread-count`);
}

export async function markNotificationRead(id) {
    return apiFetchNotification(`/notifications/${id}/read`, {
        method: "PATCH",
    });
}

export async function markAllNotificationsRead() {
    return apiFetchNotification(`/notifications/read-all`, {
        method: "POST",
    });
}

export async function fetchFeedPosts(sort = "new", cursor = null, limit = 10) {
    const url = `/community/posts/feed?sort=${sort}&limit=${limit}${cursor ? `&cursor=${cursor}` : ''}`;
    return apiFetchCommunity(url);
}

export async function fetchSuggestedCommunities() {
    return apiFetchCommunity("/community/suggested");
}

export async function fetchActiveCommunities() {
    return apiFetchCommunity("/community/active");
}

export async function fetchExploreFeed(tag = null) {
    const url = `/community/explore${tag ? `?tag=${encodeURIComponent(tag)}` : ''}`;
    return apiFetchCommunity(url);
}

export async function fetchAdminAuthMetrics() {
    return apiFetch("/auth/admin/metrics");
}

export async function fetchAdminUsers(search = "") {
    const url = `/auth/admin/users${search ? `?search=${encodeURIComponent(search)}` : ''}`;
    return apiFetch(url);
}

export async function updateAdminUserStatus(userId, status) {
    return apiFetch(`/auth/admin/users/${userId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
    });
}

export async function fetchAdminCommunityMetrics() {
    return apiFetchCommunity("/community/admin/metrics");
}

export async function fetchAdminCommunities(search = "") {
    const url = `/community/admin/communities${search ? `?search=${encodeURIComponent(search)}` : ''}`;
    return apiFetchCommunity(url);
}

export async function updateAdminCommunityPrivacy(communityId, isPrivate) {
    return apiFetchCommunity(`/community/admin/communities/${communityId}/privacy`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_private: isPrivate }),
    });
}

export async function deleteAdminCommunity(communityId) {
    return apiFetchCommunity(`/community/admin/communities/${communityId}`, {
        method: "DELETE",
    });
}

export async function fetchAdminPosts(search = "", communityId = "") {
    const params = new URLSearchParams();
    if (search) params.append("search", search);
    if (communityId) params.append("community_id", communityId);
    const queryString = params.toString();
    const url = `/community/posts/admin/posts${queryString ? `?${queryString}` : ''}`;
    return apiFetchCommunity(url);
}

export async function updateAdminPostLocked(postId, isLocked) {
    return apiFetchCommunity(`/community/posts/admin/posts/${postId}/lock`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_locked: isLocked }),
    });
}

export async function deleteAdminPost(postId) {
    return apiFetchCommunity(`/community/posts/admin/posts/${postId}`, {
        method: "DELETE",
    });
}

export async function searchCommunitiesAndPosts(query) {
    if (!query || !query.trim()) return { communities: [], posts: [] };
    const res = await apiFetchCommunity(`/community/search?q=${encodeURIComponent(query.trim())}`);
    if (res.ok) {
        return res.json();
    }
    return { communities: [], posts: [] };
}


