"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function SettingsNav() {
    const pathname = usePathname();

    const links = [
        ["/settings/profile", "Profile"],
        ["/settings/subscriptions", "Subscriptions"],
        // ["/settings/security", "Security"],
        // ["/settings/notifications", "Notifications"],
        // ["/settings/privacy", "Privacy"],
        // ["/settings/danger", "Danger Zone"],
    ];

    return (
        <div className="flex flex-col md:sticky md:top-24 md:self-start shrink-0 ">

            <nav className="flex flex-row md:flex-col gap-2 md:gap-0.5 overflow-x-auto no-scrollbar pb-2 md:pb-0 w-full -mx-4 px-4 md:mx-0 md:px-0 snap-x">
                {links.map(([href, label]) => {
                    const isActive = pathname.startsWith(href) || (pathname === "/settings" && href === "/settings/account");
                    const isDanger = href === "/settings/danger";

                    return (
                        <Link
                            key={href}
                            href={href}
                            className={`whitespace-nowrap shrink-0 snap-start rounded-md px-3 py-2 text-sm transition-colors ${
                                isActive ? "bg-white/10 text-white" : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
                            } ${isDanger ? "text-red-400 hover:text-red-500 hover:bg-red-500/10" : ""}`}
                        >
                            {label}
                        </Link>
                    );
                })}
            </nav>
        </div>
    );
}

