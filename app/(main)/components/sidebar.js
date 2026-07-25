"use client";
import React, { useEffect } from "react";
import { useSessionStore } from "@/app/store/session";
import { useUserCommunitiesStore } from "@/store/userCommunitiesStore";
import {
	Home,
	Compass,
	Bell,
	Wallet,
	Settings,
	LogOut,
	Plus,
	User,
	ShieldCheck
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sidebar } from "@/components/ui/sidebar";
import { useIsMobile } from "@/hooks/use-mobile";

export function AppSidebar() {
	const pathname = usePathname();
	const ismobile = useIsMobile();
	const { user } = useSessionStore();
	const { joinedCommunities, fetchJoinedCommunities, hydrated } = useUserCommunitiesStore();

	const isAdmin = user?.roles?.includes("admin") || user?.roles?.includes("creator");

	const logout = async () => {
		try {
			await fetch("/refresh", { method: "DELETE" });
			window.location = "/login";
		} catch (e) {
			console.error("Failed to logout", e);
		}
	};

	useEffect(() => {
		if (!hydrated) {
			fetchJoinedCommunities();
		}
	}, [fetchJoinedCommunities, hydrated]);

	const item = (to, label, icon, active) => (
		<Link
			key={to}
			href={to}
			className={`flex items-center gap-3 rounded-md px-3 py-2 text-[14px] ${active ?? (pathname === to || (to === "/" && pathname === "/home"))
				? "bg-white/5 text-white"
				: "text-white/60 hover:bg-white/5 hover:text-white"
				}`}
		>
			{icon}
			{label}
		</Link>
	);

	const colors = ["#CBA88A", "#729B63", "#7BA380", "#E8A341", "#8C9BB3"];
	return (
		<Sidebar

			// className="hidden w-[14rem] shrink-0 border-none py-10 px-8 lg:py-6 lg:pr-4 lg:px-5 lg:block !top-16 !h-[calc(100svh-4rem)]"
			// className="!border-r-0 !top-16 !h-[calc(100svh-4rem)] bg-background"
			className={`hidden w-[16rem] shrink-0 border-r border-[#332f30] py-6 lg:block !top-16 !h-[calc(100svh-4rem)] px-5`}

		>
			<div className={`flex flex-col h-full overflow-hidden ${ismobile ? "p-3" : ""}`}>
				<nav className="flex flex-col gap-0.5 shrink-0">
					{item("/home", "Home", <Home className="h-4 w-4" />)}
					{item("/explore", "Explore", <Compass className="h-4 w-4" />)}
					{item("/notifications", "Notifications", <Bell className="h-4 w-4" />)}
					{item("/wallet", "Wallet", <Wallet className="h-4 w-4" />)}
					{item("/settings", "Settings", <Settings className="h-4 w-4" />)}
					{isAdmin && item("/admin", "Admin Portal", <ShieldCheck className="h-4 w-4 text-[#F9F3E9]" />)}
				</nav>

				<div className="mt-8 px-3 text-[11px] font-medium uppercase tracking-[0.14em] text-white/40 shrink-0">
					Your communities
				</div>
				<div
					className="mt-2 flex flex-col gap-0.5 overflow-y-auto pr-2 pb-4 max-h-[290px] [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-thumb]:bg-white/10 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-track]:bg-transparent"
					style={{ scrollbarWidth: "thin" }}
				>
					{joinedCommunities?.map((c, index) => {
						const fallbackColor = colors[index % colors.length];
						return (
							<Link
								key={c.community_slug}
								href={`/c/${c.community_slug}`}
								className="group flex items-center gap-3 rounded-md px-3 py-2 text-[14px] text-white/60 hover:bg-white/5 hover:text-white"
							>
								<span
									className="h-5 w-5 rounded-full overflow-hidden flex items-center justify-center shrink-0"
									style={{ background: fallbackColor }}
								>
									<img
										src={c.community_avatar_url}
										onError={(e) => {
											e.target.style.display = "none";
										}}
										alt=""
										className="w-full h-full object-cover"
									/>
								</span>
								<span className="truncate">{c.community_name}</span>
							</Link>
						);
					})}
					{joinedCommunities?.length === 0 && (
						<div className="px-3 py-2 text-[13px] text-white/30 italic font-medium">
							No joined communities
						</div>
					)}
				</div>

				<Link
					href="/create-community"
					className="mt-2 flex items-center gap-2 rounded-md border border-dashed border-white/20 px-3 py-2 text-sm text-white/60 hover:border-white/40 hover:text-white transition-colors shrink-0 mb-4"
				>
					<Plus className="h-4 w-4" /> Create a community
				</Link>

				<button
					onClick={logout}
					className="mt-auto flex items-center gap-2 rounded-md px-3 py-2 text-sm text-white/40 hover:bg-white/5 hover:text-white/80 transition-colors shrink-0 mb-2 w-full text-left"
				>
					<LogOut className="h-4 w-4" />
					Sign out
				</button>
			</div>
		</Sidebar>
	);
}

export function BottomTabs() {
	const pathname = usePathname();
	const tab = (to, label, icon) => (
		<Link
			key={to}
			href={to}
			className={`flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] ${pathname === to || (to === "/" && pathname === "/home")
				? "text-white"
				: "text-white/40"
				}`}
		>
			{icon}
			{label}
		</Link>
	);
	return (
		<nav className="fixed inset-x-0 bottom-0 z-30 flex border-t border-white/10 bg-background/95 backdrop-blur lg:hidden pb-safe">
			{tab("/", "Home", <Home className="h-5 w-5" />)}
			{tab("/explore", "Explore", <Compass className="h-5 w-5" />)}
			{tab("/notifications", "Alerts", <Bell className="h-5 w-5" />)}
			{tab("/wallet", "Wallet", <Wallet className="h-5 w-5" />)}
			{tab("/settings", "Settings", <Settings className="h-5 w-5" />)}
		</nav>
	);
}
