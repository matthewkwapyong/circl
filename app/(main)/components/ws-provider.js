"use client";

import React, { useEffect, useRef } from "react";
import { useNotificationStore } from "@/store/notificationStore";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { apiFetchNotification } from "@/lib/api";
import { useAuthStore } from "@/lib/auth-store";
import { useSessionStore } from "@/app/store/session";
import { Bell, Sparkles, MessageSquare, ClipboardCheck, User, X } from "lucide-react";
import { parseV2Notification, getTypeTitle, getNotificationLink } from "@/lib/notification-v2";

export function WsProvider({ children }) {
	const { addNotification } = useNotificationStore();
	// const user = useAuthStore(state => state.user)
	const authUser = useSessionStore((state) => state.user);

	const router = useRouter();
	const wsRef = useRef(null);
	const reconnectTimeoutRef = useRef(null);

	useEffect(() => {
		let isMounted = true;
		let retryCount = 0;
		const connectWs = async () => {
			try {
				// 1. Fetch short-lived token using HTTP-only cookie
				const res = await apiFetchNotification("/ws-token");
				if (!res.ok) throw new Error("Failed to get WS token");

				console.log("connecting")
				const { ws_token } = await res.json();
				if (!isMounted) return;

				// 2. Construct the WebSocket URL
				const apiUrl =
					process.env.NEXT_PUBLIC_NOTIFICATION_API_URL ||
					"http://localhost:8003";
				const wsUrl = `${apiUrl.replace("http", "ws")}/ws?token=${ws_token}`;

				// 3. Connect WebSocket
				console.log("connecting")
				const ws = new WebSocket(wsUrl);
				wsRef.current = ws;
				console.log("connecting")

				ws.onopen = () => {
					console.log("WebSocket connection established");
					retryCount = 0;
				};

				ws.onmessage = (event) => {
					console.log("received a message", event)
					try {
						const data = JSON.parse(event.data);

						const newNotification = parseV2Notification(data);
						console.log(newNotification)
						if (newNotification.id == authUser.id) {
							return;
						}

						addNotification(newNotification);

						toast.custom((t) => {
							const msg = newNotification.message?.toLowerCase() || "";
							let Icon = Bell;
							let isUser = newNotification.entity_type == "comment";
							if (newNotification.entity_type == "comment" || newNotification.entity_type == "community") {
								isUser = true;
							}


							if (msg.includes("curation") || msg.includes("feature")) Icon = Sparkles;
							else if (msg.includes("discussion") || msg.includes("comment") || msg.includes("post")) Icon = MessageSquare;
							else if (msg.includes("system") || msg.includes("protocol") || msg.includes("updated")) Icon = ClipboardCheck;
							else if (msg.includes("mention") || msg.includes("subscrib") || msg.includes("join")) {
								Icon = User;
								isUser = true;
							}

							return (
								<div
									onClick={() => {
										toast.dismiss(t);
										router.push(getNotificationLink(newNotification));
									}}
									style={{ boxShadow: "0 8px 40px rgba(0,0,0,0.55), 0 1px 0 rgba(255,255,255,0.04) inset" }}
									className="w-[340px] relative flex items-center gap-3.5 px-4 py-3.5 rounded-[20px] bg-[#1a1a1a] border border-white/[0.07] cursor-pointer hover:bg-[#202020] active:scale-[0.99] transition-all duration-150"
								>
									{/* Icon / Avatar */}
									<div className="shrink-0 relative">
										<div className="w-10 h-10 rounded-[14px] bg-[#0d0d0d] border border-white/[0.06] flex items-center justify-center text-white/40 overflow-hidden">
											{isUser ? (
												<img
													alt=""
													src={`https://pub-b4125e9bb502433a832d463d7a6f5ac9.r2.dev/profiles/${newNotification.actor_id}`}
													// src={`https://api.dicebear.com/7.x/notionists/svg?seed=${newNotification.actor_id || newNotification.id}&backgroundColor=transparent`}
													className="w-full h-full object-cover"
												/>
											) : (
												<></>
												// <Icon size={17} strokeWidth={1.5} />
											)}
										</div>
										{/* small accent pip */}
										<span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-[#E0A836] border-2 border-[#1a1a1a] shadow-sm" />
									</div>

									{/* Text */}
									<div className="flex-1 min-w-0">
										<p className="text-[11px] font-semibold text-[#9A9386] uppercase tracking-[0.12em] mb-0.5">
											{getTypeTitle(newNotification.type)}
										</p>
										<p className="text-[13.5px] font-medium text-[#EDE8E1] leading-snug truncate">
											{newNotification.message}
										</p>
									</div>

									{/* Dismiss */}
									<button
										onClick={(e) => {
											e.stopPropagation();
											toast.dismiss(t);
										}}
										className="shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-white/20 hover:text-white/60 hover:bg-white/[0.06] transition-colors"
									>
										<X size={12} strokeWidth={2.5} />
									</button>
								</div>
							);
						}, { duration: 8000, unstyled: true, className: "!p-0 !bg-transparent !border-0 !shadow-none !rounded-none" });
					} catch (err) {
						console.error("Failed to parse WebSocket message:", err);
					}
				};

				ws.onerror = (error) => {
					console.error("WebSocket error:", error);
				};

				ws.onclose = () => {
					console.log("WebSocket connection closed");
					if (isMounted) scheduleReconnect();
				};
			} catch (err) {
				console.error("Failed to establish WebSocket connection:", err);
				if (isMounted) scheduleReconnect();
			}
		};

		const scheduleReconnect = () => {
			if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current);
			const delay = Math.min(1000 * Math.pow(2, retryCount), 30000);
			retryCount++;
			console.log(`Reconnecting in ${delay}ms... (Attempt ${retryCount})`);
			reconnectTimeoutRef.current = setTimeout(() => {
				if (isMounted) connectWs();
			}, delay);
		};

		connectWs();

		return () => {
			isMounted = false;
			if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current);
			if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
				wsRef.current.close();
			}
		};
	}, [addNotification, router, authUser]);

	return <>{children}</>;
}
