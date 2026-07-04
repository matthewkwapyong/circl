"use client";
import React, { useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Bell } from 'lucide-react';
import { SidebarTrigger, useSidebar } from '@/components/ui/sidebar';
import { useNotificationStore } from '@/store/notificationStore';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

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
  const { isMobile } = useSidebar();
  const { unreadCount, fetchUnreadCount, fetchRecentNotifications, notifications, hydrated } = useNotificationStore();

  useEffect(() => {
    if (!hydrated) {
      fetchUnreadCount();
      fetchRecentNotifications();
    }
  }, [fetchUnreadCount, fetchRecentNotifications, hydrated]);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 w-full bg-background border-b border-border h-16 flex items-center justify-between px-4 md:px-8">
      {/* Left section: Hamburger (Mobile) + Logo */}
      <div className="flex items-center gap-4">
        {/* The SidebarTrigger directly controls the Shadcn mobile Sidebar Context */}
        {isMobile && <SidebarTrigger className="text-foreground -ml-2" />}
        
        <Link href="/" className="font-serif text-2xl font-bold tracking-tight text-foreground ">
          Circl
        </Link>
      </div>

      {/* Right section: Links + Icons + Avatar */}
      <div className="flex items-center gap-6 md:gap-8">
        {/* Navigation Links (Hidden on mobile to preserve space) */}
        <nav className="hidden md:flex items-center gap-6">
          <NavLink href="/" currentPath={pathname}>HOME</NavLink>
          <NavLink href="/discover" currentPath={pathname}>DISCOVER</NavLink>
          <NavLink href="/create-community" currentPath={pathname}>COMMUNITIES</NavLink>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-4">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer relative focus:outline-none">
                <Bell size={20} />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] font-bold h-4 min-w-[16px] px-1 rounded-full flex items-center justify-center border-2 border-background">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-100 rounded-xl border-none border-white/5  shadow-2xl shadow-black/80">
              <DropdownMenuLabel className="flex justify-between items-center py-5">
                <span>Notifications</span>
                {unreadCount > 0 && <span className="text-xs font-normal text-muted-foreground">{unreadCount} unread</span>}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              
              <div className="max-h-[300px] overflow-y-auto">
                {notifications && notifications.length > 0 ? (
                  <div className="flex flex-col">
                    {notifications.slice(0, 5).map((notif) => (
                      <DropdownMenuItem key={notif.id} className="cursor-pointer p-3 rounded-none border-b border-white/10 last:border-0" asChild>
                         <Link href={notif.action_url || "/notifications"} className="flex flex-col gap-1 w-full bg-blue  items-start">
                           <span className={`text-sm ${!notif.read_at ? 'font-bold text-foregroun' : 'font-medium text-foreground/80'} capitalize`}>
                             {notif.title || notif.type?.replace('_', ' ')}
                           </span>
                           <span className="text-xs text-muted-foreground line-clamp-2">{notif.message || notif.content}</span>
                         </Link>
                      </DropdownMenuItem>
                    ))}
                  </div>
                ) : (
                  <div className="p-6 text-sm text-center text-muted-foreground">
                    You're all caught up!
                  </div>
                )}
              </div>

              <DropdownMenuSeparator />
              <DropdownMenuItem asChild className="p-2">
                <Link href="/notifications" className="w-full justify-center text-primary font-medium cursor-pointer text-center">
                  View all notifications
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          
          <button className="h-9 w-9 rounded-full bg-accent/20 overflow-hidden border border-border flex items-center justify-center cursor-pointer hover:ring-2 hover:ring-accent transition-all">
             <img src={"https://api.dicebear.com/7.x/notionists/svg?seed=Felix"} alt="User Avatar" className="w-full h-full object-cover" />
          </button>
        </div>
      </div>
    </header>
  );
}
