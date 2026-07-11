"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Compass, Users, Wallet, User } from "lucide-react";
import { useNotificationStore } from "@/store/notificationStore";

export function BottomBar() {
  const pathname = usePathname();
  const { unreadCount } = useNotificationStore();

  const navItems = [
    {
      label: "Home",
      icon: Home,
      href: "/",
    },
    {
      label: "Explore",
      icon: Compass,
      href: "/explore",
    },
    {
      label: "Communities",
      icon: Users,
      href: "/community/mine",
    },
    {
      label: "Wallet",
      icon: Wallet,
      href: "/wallet",
    },
    {
      label: "You",
      icon: User,
      href: "/profile",
    },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-white/5 bg-[#0e0e0e]/95 backdrop-blur-md md:hidden pb-[env(safe-area-inset-bottom,0px)]">
      <nav className="mx-auto flex h-16 max-w-md items-center justify-around px-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href ||
            (item.href !== "/" && pathname?.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`relative flex flex-col items-center justify-center gap-1 w-16 h-full transition-colors ${
                isActive ? "text-[#F9F3E9]" : "text-[#8B8B8F] hover:text-[#F9F3E9]/80"
              }`}
            >
              <div className="relative flex items-center justify-center">
                <Icon
                  size={20}
                  strokeWidth={isActive ? 2.5 : 2}
                  className="transition-transform duration-200 active:scale-95"
                />
                {item.badge && (
                  <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-[#E0A836] shadow-[0_0_6px_rgba(224,168,54,0.6)] border border-[#0e0e0e]" />
                )}
              </div>
              <span
                className={`text-[10px] tracking-wide transition-all ${
                  isActive ? "font-bold text-[#F9F3E9]" : "font-medium text-[#8B8B8F]"
                }`}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
