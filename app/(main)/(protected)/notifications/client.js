"use client";

import React, { useEffect, useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { Check, CheckCircle2, Loader2, Bell } from "lucide-react";
import { 
    fetchNotifications, 
    markNotificationRead, 
    markAllNotificationsRead 
} from "@/lib/api";
import { useNotificationStore } from "@/store/notificationStore";
import Link from "next/link";

export default function NotificationsClient() {
    const [notifications, setNotifications] = useState([]);
    const [nextCursor, setNextCursor] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [isMarkingAll, setIsMarkingAll] = useState(false);
    const { decrementUnreadCount, clearUnreadCount, latestNotification } = useNotificationStore();

    const loadNotifications = async (cursor = null) => {
        if (cursor) setIsLoadingMore(true);
        else setIsLoading(true);

        try {
            const res = await fetchNotifications(cursor);
            if (res.ok) {
                const data = await res.json();
                if (cursor) {
                    setNotifications(prev => [...prev, ...data.data]);
                } else {
                    setNotifications(data.data);
                }
                setNextCursor(data.next_cursor);
            }
        } catch (err) {
            console.error("Failed to fetch notifications:", err);
        } finally {
            setIsLoading(false);
            setIsLoadingMore(false);
        }
    };

    useEffect(() => {
        loadNotifications();
    }, []);

    useEffect(() => {
        if (latestNotification) {
            setNotifications(prev => {
                // Prevent duplicates
                if (prev.find(n => n.id === latestNotification.id)) return prev;
                return [latestNotification, ...prev];
            });
        }
    }, [latestNotification]);

    const handleMarkAsRead = async (id, e) => {
        if (e) {
            e.preventDefault();
            e.stopPropagation();
        }
        
        const notification = notifications.find(n => n.id === id);
        if (!notification || notification.is_read) return;

        // Optimistic update
        setNotifications(prev => prev.map(n => 
            n.id === id ? { ...n, is_read: true } : n
        ));
        decrementUnreadCount();

        try {
            await markNotificationRead(id);
        } catch (err) {
            console.error("Failed to mark as read:", err);
            // Revert on failure
            setNotifications(prev => prev.map(n => 
                n.id === id ? { ...n, is_read: false } : n
            ));
        }
    };

    const handleMarkAllAsRead = async () => {
        if (isMarkingAll) return;
        setIsMarkingAll(true);

        // Optimistic
        setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
        clearUnreadCount();

        try {
            await markAllNotificationsRead();
        } catch (err) {
            console.error("Failed to mark all as read:", err);
        } finally {
            setIsMarkingAll(false);
        }
    };

    const getNotificationLink = (notification) => {
        if (notification.entity_type === "post" && notification.community_id) {
            return `/c/${notification.community_id}/p/${notification.entity_id}`;
        }
        if (notification.community_id) {
            return `/c/${notification.community_id}`;
        }
        return "#";
    };

    if (isLoading) {
        return (
            <div className="w-full min-h-screen bg-background flex justify-center items-center">
                <Loader2 size={32} className="animate-spin text-white/20" />
            </div>
        );
    }

    return (
        <div className="w-full min-h-screen bg-background text-foreground pb-20">
            <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
                
                <div className="flex items-center justify-between mb-8">
                    <h1 className="text-2xl font-bold tracking-tight text-white/90">Notifications</h1>
                    
                    {notifications.some(n => !n.is_read) && (
                        <button 
                            onClick={handleMarkAllAsRead}
                            disabled={isMarkingAll}
                            className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-sm font-medium transition-colors text-white/70 hover:text-white"
                        >
                            <CheckCircle2 size={16} className={isMarkingAll ? "opacity-50" : "text-green-400"} />
                            {isMarkingAll ? "Marking..." : "Mark all as read"}
                        </button>
                    )}
                </div>

                {notifications.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-white/30 bg-[#1c1c1c] border border-white/5 rounded-xl">
                        <Bell size={48} className="mb-4 opacity-20" />
                        <h3 className="text-lg font-medium text-white/60 mb-1">No notifications yet</h3>
                        <p className="text-sm">You're all caught up!</p>
                    </div>
                ) : (
                    <div className="bg-[#1c1c1c] border border-white/5 rounded-xl shadow-sm overflow-hidden flex flex-col divide-y divide-white/5">
                        {notifications.map((notification) => {
                            const isUnread = !notification.is_read;
                            let relativeTime = "";
                            try {
                                if (notification.created_at) {
                                    relativeTime = formatDistanceToNow(new Date(notification.created_at + "Z"), { addSuffix: true });
                                }
                            } catch(e) {}

                            return (
                                <Link 
                                    href={getNotificationLink(notification)} 
                                    key={notification.id}
                                    onClick={() => {
                                        if (isUnread) handleMarkAsRead(notification.id);
                                    }}
                                    className={`relative p-5 transition-colors group flex items-start gap-4 ${isUnread ? 'bg-white/[0.03] hover:bg-white/[0.06]' : 'hover:bg-white/[0.02]'}`}
                                >
                                    {/* Unread Indicator Edge */}
                                    {isUnread && (
                                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-accent shadow-[0_0_8px_rgba(var(--accent),0.4)]"></div>
                                    )}

                                    {/* Icon / Avatar Space */}
                                    <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center shrink-0 text-white/50">
                                        <Bell size={18} />
                                    </div>

                                    {/* Content */}
                                    <div className="flex-1 flex flex-col pt-0.5">
                                        <div className="text-[14.5px] text-white/80 leading-relaxed pr-8">
                                            {notification.message}
                                        </div>
                                        <span className="text-[12px] font-medium text-white/40 mt-1.5">
                                            {relativeTime}
                                        </span>
                                    </div>

                                    {/* Manual Mark Read Action */}
                                    {isUnread && (
                                        <button 
                                            onClick={(e) => handleMarkAsRead(notification.id, e)}
                                            className="opacity-0 group-hover:opacity-100 p-2 text-white/40 hover:text-green-400 hover:bg-white/5 rounded-full transition-all absolute right-4 top-1/2 -translate-y-1/2"
                                            title="Mark as read"
                                        >
                                            <Check size={18} />
                                        </button>
                                    )}
                                </Link>
                            );
                        })}
                    </div>
                )}

                {nextCursor && (
                    <button 
                        onClick={() => loadNotifications(nextCursor)}
                        disabled={isLoadingMore}
                        className="w-full py-4 text-sm font-semibold text-white/40 hover:text-white transition-colors bg-white/[0.02] hover:bg-white/[0.04] rounded-xl mt-6 border border-white/5"
                    >
                        {isLoadingMore ? "Loading..." : "Load older notifications"}
                    </button>
                )}

            </div>
        </div>
    );
}
