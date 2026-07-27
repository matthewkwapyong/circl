"use client";

import React, { useEffect, useState } from "react";
import { formatDistanceToNow, isToday, isThisWeek, format } from "date-fns";
import { Check, CheckCircle2, Loader2, Bell, Sparkles, MessageSquare, ClipboardCheck, User, Clock, Calendar } from "lucide-react";
import {
    fetchNotifications,
    markNotificationRead,
    markAllNotificationsRead
} from "@/lib/api";
import { useNotificationStore } from "@/store/notificationStore";
import { parseV2Notification, getNotificationLink } from "@/lib/notification-v2";
import Link from "next/link";
import { Separator } from "@/components/ui/separator";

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
                const parsedData = data.data.map(parseV2Notification);
                if (cursor) {
                    setNotifications(prev => [...prev, ...parsedData]);
                } else {
                    setNotifications(parsedData);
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



    if (isLoading) {
        return (
            <div className="w-full min-h-screen bg-background flex justify-center items-center">
                <Loader2 size={32} className="animate-spin text-white/20" />
            </div>
        );
    }

    const groupNotifications = (notifs) => {
        const groups = { today: [], thisWeek: [], earlier: [] };
        notifs.forEach(n => {
            let d;
            try {
                d = new Date(n.created_at + "Z");
            } catch (e) {
                groups.earlier.push(n);
                return;
            }
            if (isToday(d)) groups.today.push(n);
            else if (isThisWeek(d)) groups.thisWeek.push(n);
            else groups.earlier.push(n);
        });
        return groups;
    };

    const SectionHeader = ({ title }) => (
        <div className="flex items-center gap-4 mb-3 mt-10 ml-5">
            <div className="w-[1px] h-3.5 bg-white/20"></div>
            <span className="text-[10px] uppercase tracking-[0.2em] text-[#8a8174] font-bold">{title}</span>
        </div>
    );

    const renderNotificationItem = (notification, idx) => {
        const itemKey = notification.id || notification.event_id || `notif-${idx}`;
        const isUnread = !notification.is_read;
        let d = new Date();
        try {
            d = new Date(notification.created_at + "Z");
        } catch (e) { }

        const msg = notification.message?.toLowerCase() || "";
        let Icon = Bell;
        let isUser = false;

        if (msg.includes("curation") || msg.includes("feature")) Icon = Sparkles;
        else if (msg.includes("discussion") || msg.includes("comment") || msg.includes("post")) Icon = MessageSquare;
        else if (msg.includes("system") || msg.includes("protocol") || msg.includes("updated")) Icon = ClipboardCheck;
        else if (msg.includes("mention") || msg.includes("subscrib") || msg.includes("join")) {
            Icon = User;
            isUser = true;
        }

        const TimeIcon = isToday(d) ? Clock : Calendar;
        let timeText = "";
        try {
            if (isToday(d)) {
                timeText = formatDistanceToNow(d).toUpperCase() + " AGO";
            } else if (isThisWeek(d)) {
                timeText = format(d, "EEEE").toUpperCase();
            } else {
                timeText = format(d, "MMM d").toUpperCase();
            }
        } catch (e) { }

        return (
            <React.Fragment key={itemKey}>
                <Link
                    href={getNotificationLink(notification)}
                    onClick={() => {
                        if (isUnread) handleMarkAsRead(notification.id);
                    }}
                    className={`relative px-5 py-6 transition-colors group flex items-start rounded-2xl gap-5  ${isUnread ? 'bg-[#2425228a]' : 'hover:bg-white/[0.02] '}`}
                >
                    {/* Unread Indicator Dot */}
                    {isUnread && (
                        <div className="absolute left-2.5 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-[#ebdbce] shadow-[0_0_6px_rgba(224,168,54,0.6)]" />
                    )}

                    {/* Icon Space */}
                    <div className="w-10 h-10 rounded-full bg-[#111111] border border-white/5 flex items-center justify-center shrink-0 text-white/50 mt-1 shadow-inner">
                        {isUser ? (
                            <div className="w-full h-full rounded-full bg-white/10 flex items-center justify-center overflow-hidden">
                                <img src={`https://api.dicebear.com/7.x/notionists/svg?seed=${notification.id}&backgroundColor=transparent`} alt="" className="w-full h-full object-cover opacity-80" />
                            </div>
                        ) : (
                            <Icon size={16} />
                        )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 flex flex-col pt-0.5 justify-center min-h-[40px]">
                        <div className="text-[15.5px] text-[#e8e4df] leading-snug pr-28">
                            {notification.message}
                        </div>
                        <div className="flex items-center gap-1.5 mt-2.5 text-[10px] tracking-widest font-bold text-[#8a8174]">
                            <TimeIcon size={11} className="opacity-70" />
                            {timeText || "RECENT"}
                        </div>
                    </div>

                    {/* View Profile / Actions */}
                    {msg.includes("subscrib") && (
                        <div className="absolute right-6 top-1/2 -translate-y-1/2">
                            <button className="px-4 py-1.5 rounded-full border border-white/10 text-[11px] text-[#e8e4df] font-medium hover:bg-white/5 transition-colors">
                                View Profile
                            </button>
                        </div>
                    )}
                </Link>
                <Separator />
            </React.Fragment>
        );
    };

    const grouped = groupNotifications(notifications);

    return (
        <div className="w-full min-h-screentext-foreground pb-20 font-sans">
            <div className="max-w-4xl mx-auto px-4 sm:px-8 py-12">

                <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
                    <div>
                        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white mb-3">Notifications</h1>
                        <p className="text-[#d4c8b8] text-[17px] tracking-wide">Your alerts and community updates.</p>
                    </div>

                    {notifications.some(n => !n.is_read) && (
                        <button
                            onClick={handleMarkAllAsRead}
                            disabled={isMarkingAll}
                            className="px-6 py-2.5 bg-muted hover:bg-muted/80 text-foreground text-sm font-medium rounded-xl transition-colors flex items-center gap-2 disabled:opacity-50"
                        >
                            <CheckCircle2 size={14} className={isMarkingAll ? "opacity-50" : ""} />
                            {isMarkingAll ? "Marking..." : "Mark all as read"}
                        </button>
                    )}
                </div>

                {notifications.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-32 text-white/30 bg-transparent rounded-xl">
                        <Bell size={32} className="mb-4 opacity-20" />
                        <h3 className="text-lg text-[#d4c8b8] mb-1 font-medium">No notifications yet</h3>
                    </div>
                ) : (
                    <div className="flex flex-col pb-8 gap-3">
                        {grouped.today.length > 0 && (
                            <>
                                <SectionHeader title="Today" />
                                <div className="flex flex-col gap-3">
                                    {grouped.today.map(renderNotificationItem)}
                                </div>
                            </>
                        )}

                        {grouped.thisWeek.length > 0 && (
                            <>
                                <SectionHeader title="This Week" />
                                <div className="flex flex-col gap-3">
                                    {grouped.thisWeek.map(renderNotificationItem)}
                                </div>
                            </>
                        )}

                        {grouped.earlier.length > 0 && (
                            <>
                                <SectionHeader title="Earlier" />
                                <div className="flex flex-col gap-3">
                                    {grouped.earlier.map(renderNotificationItem)}
                                </div>
                            </>
                        )}
                    </div>
                )}

                {nextCursor && (
                    <div className="flex justify-center mt-10">
                        <button
                            onClick={() => loadNotifications(nextCursor)}
                            disabled={isLoadingMore}
                            className="px-8 py-4.5 bg-white/10 hover:bg-white/20 text-white rounded-full text-xs font-semibold transition-all cursor-pointer disabled:opacity-50 flex items-center gap-2 select-none"
                        >
                            {isLoadingMore ? (
                                <>
                                    <Loader2 size={14} className="animate-spin" />
                                    Loading older notifications...
                                </>
                            ) : (
                                "Load older notifications"
                            )}
                        </button>
                    </div>
                )}

            </div>
        </div>
    );
}
