"use client";

import React, { useEffect, useRef } from "react";
import { useNotificationStore } from "@/store/notificationStore";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { apiFetchNotification } from "@/lib/api";
import { useAuthStore } from "@/lib/auth-store";
import { useSessionStore } from "@/app/store/session";

const getTypeTitle = (type) => {
	switch (type) {
		case "post_liked":
			return "Post Liked";
		case "post_commented":
			return "New Comment";
		case "comment_replied":
			return "New Reply";
		case "comment_liked":
			return "Comment Liked";
		case "member_joined":
			return "New Member";
		default:
			return "New Notification";
	}
};

const getNotificationLink = (notification) => {
	if (notification.entity_type === "post" && notification.community_id) {
		return `/c/${notification.community_id}/p/${notification.entity_id}`;
	}
	if (notification.community_id) {
		return `/c/${notification.community_id}`;
	}
	return "/notifications";
};

export function WsProvider({ children }) {
	const { addNotification } = useNotificationStore();
	// const user = useAuthStore(state => state.user)
	const authUser = useSessionStore((state) => state.user);
	console.log(authUser);

	const router = useRouter();
	const wsRef = useRef(null);

	useEffect(() => {
		let isMounted = true;

		const connectWs = async () => {
			try {
				// 1. Fetch short-lived token using HTTP-only cookie
				const res = await apiFetchNotification("/ws-token");
				if (!res.ok) throw new Error("Failed to get WS token");

				const { ws_token } = await res.json();
				if (!isMounted) return;

				// 2. Construct the WebSocket URL
				const apiUrl =
					process.env.NEXT_PUBLIC_NOTIFICATION_API_URL ||
					"http://localhost:8003";
				const wsUrl = `${apiUrl.replace("http", "ws")}/ws?token=${ws_token}`;

				// 3. Connect WebSocket
				const ws = new WebSocket(wsUrl);
				wsRef.current = ws;

				ws.onopen = () => {
					console.log("WebSocket connection established");
				};

				ws.onmessage = (event) => {
					try {
						const data = JSON.parse(event.data);

						const newNotification = {
							id: data.id,
							type: data.type,
							message: data.message,
							entity_type: data.entity_type,
							entity_id: data.entity_id,
							community_id: data.community_id,
							actor_id: data.actor_id,
							is_read: data.is_read,
							created_at: data.created_at,
						};
						if (actor_id.id == authUser.id) {
							return;
						}

						addNotification(newNotification);

						toast(getTypeTitle(newNotification.type), {
							description: newNotification.message,
							action: {
								label: "View",
								onClick: () =>
									router.push(getNotificationLink(newNotification)),
							},
						});
					} catch (err) {
						console.error("Failed to parse WebSocket message:", err);
					}
				};

				ws.onerror = (error) => {
					console.error("WebSocket error:", error);
				};

				ws.onclose = () => {
					console.log("WebSocket connection closed");
				};
			} catch (err) {
				console.error("Failed to establish WebSocket connection:", err);
			}
		};

		connectWs();

		return () => {
			isMounted = false;
			if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
				wsRef.current.close();
			}
		};
	}, [addNotification, router, authUser]);

	return <>{children}</>;
}
