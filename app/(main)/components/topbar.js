"use client";
import React, { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { Bell, Search, Heart, MessageSquare, UserPlus, Megaphone, Info, Loader2, X } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { getTypeTitle, parseV2Notification, getNotificationLink } from '@/lib/notification-v2';
import { searchCommunitiesAndPosts } from '@/lib/api';
import { useNotificationStore } from '@/store/notificationStore';
import { useSessionStore } from "@/app/store/session";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { SidebarTrigger } from '@/components/ui/sidebar';

function NavLink({ href, currentPath, children }) {
  const isActive = currentPath === href || (href !== '/' && currentPath?.startsWith(href));

  return (
    <Link
      href={href}
      className={`text-[11px] font-semibold tracking-[0.1em] transition-all relative py-1
        ${isActive ? 'text-foreground' : 'text-muted-foreground hover:text-foreground/80'}
      `}
    >
      {children}
      {/* Active Underline Indicator */}
      {isActive && (
        <span className="absolute -bottom-1 left-0 w-full h-[1px] bg-foreground transition-all duration-300"></span>
      )}
    </Link>
  );
}

export function TopBar() {
  const pathname = usePathname();
  const router = useRouter();
  const { unreadCount, fetchUnreadCount, fetchRecentNotifications, notifications, hydrated } = useNotificationStore();
  const user = useSessionStore((state) => state.user);

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState({ communities: [], posts: [] });
  const [isSearching, setIsSearching] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const searchRef = useRef(null);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults({ communities: [], posts: [] });
      setIsSearchOpen(false);
      return;
    }

    setIsSearching(true);
    setIsSearchOpen(true);

    const timer = setTimeout(async () => {
      try {
        const data = await searchCommunitiesAndPosts(searchQuery);
        setSearchResults(data);
      } catch (err) {
        console.error("Search failed:", err);
      } finally {
        setIsSearching(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setIsSearchOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!hydrated) {
      fetchUnreadCount();
      fetchRecentNotifications();
    }
  }, [fetchUnreadCount, fetchRecentNotifications, hydrated]);

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-background/85 backdrop-blur-md">
      {user?.status === "suspended" && (
        <div className="bg-rose-500/15 border-b border-rose-500/20 px-4 py-2 text-center text-xs font-semibold text-rose-300 flex items-center justify-center gap-2">
          <span>⚠️ Your account is currently suspended. You are in read-only mode (creating posts, comments, and joining communities are disabled).</span>
        </div>
      )}
      <div className="flex h-14 w-full items-center justify-between gap-4 px-4 sm:px-6">
        {/* Left Section: Logo & Mobile Trigger */}
        <div className="flex items-center gap-3">
          <div className="md:hidden flex items-center">
            <SidebarTrigger />
          </div>
          <Link href="/" className="flex items-center gap-2">
            <span className="font-serif text-[24px] font-bold tracking-tight text-white">Circl</span>
          </Link>
        </div>

        {/* Middle Section: Search Bar */}
        <div ref={searchRef} className="relative hidden w-full max-w-md md:block">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/50" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => {
              if (searchQuery.trim()) setIsSearchOpen(true);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && searchQuery.trim()) {
                setIsSearchOpen(false);
                router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
              }
            }}
            placeholder="Search communities and posts…"
            className="h-9 w-full rounded-md border border-white/10 bg-white/5 pl-9 pr-8 text-sm text-white placeholder:text-white/50 focus:border-white/20 focus:outline-none"
          />
          {searchQuery && (
            <button
              onClick={() => {
                setSearchQuery("");
                setIsSearchOpen(false);
              }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition-colors"
            >
              <X size={14} />
            </button>
          )}

          {/* Search Dropdown Popover */}
          {isSearchOpen && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-[#141416] border border-white/10 rounded-2xl shadow-2xl overflow-hidden z-50 animate-in fade-in-50 duration-150">
              {isSearching ? (
                <div className="flex items-center justify-center p-6 text-white/40 text-xs gap-2">
                  <Loader2 size={16} className="animate-spin text-white/60" />
                  <span>Searching...</span>
                </div>
              ) : searchResults.communities.length === 0 && searchResults.posts.length === 0 ? (
                <div className="p-6 text-center text-xs text-white/40 font-medium">
                  No matching communities or posts found for "{searchQuery}"
                </div>
              ) : (
                <div className="max-h-[380px] overflow-y-auto divide-y divide-white/5 p-2">
                  {/* Communities Section */}
                  {searchResults.communities.length > 0 && (
                    <div className="pb-2">
                      <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#8a8174]">
                        Communities
                      </div>
                      <div className="flex flex-col gap-1 mt-1">
                        {searchResults.communities.map((comm) => (
                          <Link
                            key={comm.id}
                            href={`/c/${comm.slug}`}
                            onClick={() => setIsSearchOpen(false)}
                            className="flex items-center justify-between p-2 rounded-xl hover:bg-white/5 transition-colors group"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              {comm.avatar_url ? (
                                <img
                                  src={comm.avatar_url}
                                  alt=""
                                  className="w-7 h-7 rounded-full object-cover border border-white/10 shrink-0"
                                />
                              ) : (
                                <div className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center text-[10px] font-bold text-white shrink-0">
                                  {comm.name.substring(0, 2).toUpperCase()}
                                </div>
                              )}
                              <div className="flex flex-col min-w-0">
                                <span className="text-xs font-semibold text-white group-hover:text-[#F9F3E9] truncate">
                                  {comm.name}
                                </span>
                                <span className="text-[10px] text-white/40 truncate">
                                  c/{comm.slug}
                                </span>
                              </div>
                            </div>
                            <span className="text-[10px] text-white/40 shrink-0 font-medium ml-2">
                              {comm.member_count} members
                            </span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Posts Section */}
                  {searchResults.posts.length > 0 && (
                    <div className="pt-2">
                      <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#8a8174]">
                        Posts
                      </div>
                      <div className="flex flex-col gap-1 mt-1">
                        {searchResults.posts.map((post) => (
                          <Link
                            key={post.id}
                            href={`/c/${post.community_slug || post.community_id}/p/${post.id}`}
                            onClick={() => setIsSearchOpen(false)}
                            className="flex flex-col gap-0.5 p-2 rounded-xl hover:bg-white/5 transition-colors group"
                          >
                            <div className="flex items-center gap-1.5 text-[10px] text-[#8a8174]">
                              <span className="font-semibold text-white/60">c/{post.community_slug || "community"}</span>
                            </div>
                            <span className="text-xs font-medium text-white/90 group-hover:text-white line-clamp-1">
                              {post.title || post.body}
                            </span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {searchQuery.trim() && (
                <div className="p-2 border-t border-white/5 bg-[#111113]">
                  <Link
                    href={`/search?q=${encodeURIComponent(searchQuery.trim())}`}
                    onClick={() => setIsSearchOpen(false)}
                    className="block text-center py-2 text-xs font-semibold text-white/70 hover:text-white hover:bg-white/5 rounded-xl transition-colors"
                  >
                    View all results for "{searchQuery}" →
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Section: Notifications */}
        <div className="flex items-center gap-1">
          {/* <Link href="/explore" className="hidden rounded-md px-3 py-1.5 text-sm text-white/60 hover:bg-white/5 hover:text-white md:inline-flex">
            Explore
          </Link> */}

          {/* Notifications Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button id="topbar-notifications-trigger" className="relative rounded-xl p-2 text-[#8B8B8F] hover:bg-white/5 hover:text-[#F2F1ED] transition-colors focus:outline-none">
                <Bell className="h-[18px] w-[18px]" strokeWidth={2.5} />
                {unreadCount > 0 && (
                  <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#ebdbce] shadow-[0_0_8px_rgba(224,168,54,0.6)] border border-[#111111]" />
                )}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[340px] rounded-2xl bg-[#141415] border border-[rgba(255,255,255,0.08)] shadow-2xl shadow-black/80 p-0 overflow-hidden">
              <DropdownMenuLabel className="flex justify-between items-center px-4 py-3 border-b border-[rgba(255,255,255,0.04)] font-semibold text-[14px] text-[#F2F1ED]">
                <span>Notifications</span>
                {unreadCount > 0 && <span className="text-[11px] font-medium text-[#white] bg-[#ebdbce]/10 px-2 py-0.5 rounded-full">{unreadCount} new</span>}
              </DropdownMenuLabel>
              <div className="max-h-[340px] overflow-y-auto">
                {notifications && notifications.length > 0 ? (
                  <div className="flex flex-col">
                    {notifications.slice(0, 5).map((notif) => {
                      const isUnread = !notif.read_at;
                      const typeIcons = {
                        post_liked: <Heart className="h-3 w-3" />,
                        post_commented: <MessageSquare className="h-3 w-3" />,
                        comment_replied: <MessageSquare className="h-3 w-3" />,
                        member_joined: <UserPlus className="h-3 w-3" />,
                      };
                      const typeColors = {
                        post_liked: 'bg-rose-500/80',
                        post_commented: 'bg-blue-500/80',
                        comment_replied: 'bg-blue-500/80',
                        member_joined: 'bg-violet-500/80',
                      };
                      const parsed = parseV2Notification(notif);
                      const typeKey = notif.type;
                      const TypeIcon = typeIcons[typeKey] || <Info className="h-3 w-3" />;
                      const iconBg = typeColors[typeKey] || 'bg-white/20';
                      const typeLabel = getTypeTitle(notif.type);
                      const href = getNotificationLink(parsed);
                      let relativeTime = '';
                      try {
                        if (notif.created_at) {
                          relativeTime = formatDistanceToNow(new Date(notif.created_at), { addSuffix: true });
                        }
                      } catch (_) { }
                      return (
                        <DropdownMenuItem key={notif.id} className="cursor-pointer p-0 rounded-none border-b border-[rgba(255,255,255,0.03)] last:border-0 focus:bg-[#1A1A1B] focus:text-inherit" asChild>
                          <Link href={href} className={`flex items-start gap-3 w-full px-4 py-3.5 transition-colors group ${isUnread ? 'bg-white/[0.025]' : 'hover:bg-white/[0.015]'}`}>

                            {/* Actor avatar with type icon pip */}
                            <div className="relative shrink-0 mt-0.5">
                              <div className="w-9 h-9 rounded-full bg-[#222] border border-white/[0.07] overflow-hidden flex items-center justify-center relative">
                                {notif.actor_id ? (
                                  <Image
                                    src={`https://pub-b4125e9bb502433a832d463d7a6f5ac9.r2.dev/profiles/${notif.actor_id}`}
                                    alt=""
                                    fill
                                    sizes="36px"
                                    className="object-cover"
                                  />
                                ) : (
                                  <Bell className="h-4 w-4 text-white/30" />
                                )}
                              </div>
                              {/* type icon pip */}
                            </div>

                            {/* Text content */}
                            <div className="flex-1 min-w-0 flex flex-col gap-0.5">
                              <div className="flex items-baseline justify-between gap-2">
                                <span className={`text-[13px] truncate leading-tight ${isUnread ? 'font-semibold text-[#F2F1ED]' : 'font-medium text-[#F2F1ED]/75'}`}>
                                  {typeLabel}
                                </span>
                                {relativeTime && (
                                  <span className="text-[11px] text-[#8B8B8F] whitespace-nowrap shrink-0">{relativeTime}</span>
                                )}
                              </div>
                              <span className="text-[12px] text-[#8B8B8F] line-clamp-2 leading-relaxed">
                                {parsed.message || notif.message}
                              </span>
                            </div>

                            {/* Unread dot */}
                            {isUnread && (
                              <div className="shrink-0 mt-2">
                                <div className="h-1.5 w-1.5 rounded-full bg-[#ebdbce] shadow-[0_0_6px_rgba(224,168,54,0.6)]" />
                              </div>
                            )}
                          </Link>
                        </DropdownMenuItem>
                      );
                    })}
                  </div>
                ) : (
                  <div className="px-4 py-8 flex flex-col items-center justify-center text-center">
                    <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center mb-3">
                      <Bell className="h-4 w-4 text-[#8B8B8F]" />
                    </div>
                    <span className="text-[13px] font-medium text-[#F2F1ED] mb-1">You're all caught up!</span>
                    <span className="text-[12px] text-[#8B8B8F]">No new notifications</span>
                  </div>
                )}
              </div>
              <div className="border-t border-[rgba(255,255,255,0.04)] bg-[#111111]">
                <DropdownMenuItem asChild className="p-0 focus:bg-transparent">
                  <Link href="/notifications" className="block w-full py-3 px-3 text-[12px] font-medium text-[#8B8B8F] hover:text-[#F2F1ED] text-center transition-colors hover:bg-white/[0.02]">
                    View all notifications
                  </Link>
                </DropdownMenuItem>
              </div>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* <Link href="/wallet" className="hidden rounded-md p-2 text-white/60 hover:bg-white/5 hover:text-white sm:inline-flex">
            <Wallet className="h-[18px] w-[18px]" />
          </Link> */}
          {/* <Link
            href={"/profile"}
            className="ml-1 h-8 w-8 rounded-full ring-1 ring-white/10 hover:ring-white/30 overflow-hidden shrink-0 flex items-center justify-center bg-indigo-500/80 text-[10px] font-bold text-white"
            aria-label="Profile"
          >
            {user ? (
							<img
								src={`https://pub-b4125e9bb502433a832d463d7a6f5ac9.r2.dev/profiles/${user.id}`}
								alt=""
								className="w-full h-full object-cover"
								onError={(e) => {
									e.target.style.display = "none";
									e.target.parentElement.innerText = user?.username?.substring(0, 2).toUpperCase() || "";
								}}
							/>
            ) : (
              "..."
            )}
          </Link> */}
        </div>
      </div>
    </header>
  );
}
