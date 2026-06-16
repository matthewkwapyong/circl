"use client";
import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarGroup,
	SidebarHeader,
	SidebarMenuButton,
	SidebarMenu,
	SidebarMenuItem,
	SidebarGroupLabel,
	SidebarGroupContent,
	SidebarMenuSub,
	SidebarMenuSubItem,
	SidebarMenuSubButton,
} from "@/components/ui/sidebar";
import React, { useEffect, useState } from "react";
import { apiFetchCommunity } from "@/lib/api";
import { useUserCommunitiesStore } from "@/store/userCommunitiesStore";
import {
	Collapsible,
	CollapsibleTrigger,
	CollapsibleContent,
} from "@/components/ui/collapsible";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "@/components/ui/tooltip";
import { ChevronDown, LogOut, Wind } from "lucide-react";
import { clearSession } from "@/lib/session";
import { LogIn, Plus, Users, Menu, Bookmark, HelpCircle, Wallet, CreditCard } from "lucide-react";
import { redirect } from "next/navigation";
import Link from "next/link";

export function AppSidebar() {
	const logout = async () => {
		try {
			const res = await fetch("/refresh", { method: "DELETE" });
			window.location = "/login"
			// redirect("/login");
		} catch (e) {
			console.error("Failed to logout", e);
		}
	};

	const { joinedCommunities, fetchJoinedCommunities, hydrated } = useUserCommunitiesStore();

	useEffect(() => {
		if (!hydrated) {
			fetchJoinedCommunities();
		}
	}, [fetchJoinedCommunities, hydrated]);

	// Mock data for the Help collapsible section
	const helpItems = [
		{ title: "Getting Started", url: "#" },
		{ title: "FAQ", url: "#" },
		{ title: "Contact Support", url: "#" },
		{ title: "Report a Bug", url: "#" },
	];
	const actionItems = [
		{ title: "Create Community", url: "/create-community", icon: Users },
		{ title: "My Subscriptions", url: "/account/subscriptions", icon: CreditCard },
		{ title: "Wallet", url: "/wallet", icon: Wallet },
	];

	return (
		<Sidebar variant="" className="!border-r-0 !top-16 !h-[calc(100svh-4rem)]">

			<SidebarContent className="px-3">
				<SidebarGroup>
					<SidebarGroupLabel className="text-[11px] font-bold text-white/30 tracking-[0.1em] uppercase px-3 mb-4">
						Your Communities
					</SidebarGroupLabel>
					<SidebarGroupContent>
						<SidebarMenu className="gap-1.5">
							{joinedCommunities?.map((community) => (
								<SidebarMenuItem key={community.community_id}>
									<SidebarMenuButton
										asChild
										className="rounded-lg transition-all duration-200 h-[42px] px-3 text-white/60 hover:bg-white/5 hover:text-white group"
									>
										<Link href={`/c/${community.community_slug}`} className="flex items-center gap-3 w-full">
											<img src={community?.community_avatar_url} onError={(e) => { e.target.style.display = "none"; e.target.parentElement.innerText = community.community_name.substring(0, 2).toUpperCase(); }} alt="" className="w-5 h-5 rounded-md object-cover shrink-0" />

											<span className="text-[14px] font-medium truncate tracking-wide">
												{community.community_name}
											</span>
										</Link>
									</SidebarMenuButton>
								</SidebarMenuItem>
							))}
							{joinedCommunities.length === 0 && (
								<div className="px-3 py-2 text-[12px] text-white/20 italic font-medium">
									No joined communities
								</div>
							)}
						</SidebarMenu>
					</SidebarGroupContent>
				</SidebarGroup>

				<SidebarGroup>
					<SidebarMenu className="gap-2">
						{actionItems?.map((item) => (
							<SideBar_Item
								key={item.title}
								item={item}

							/>
						))}
						{/* <SideBar_Item item={{ title: "Communities", url: "/communities", icon: Users }}  /> */}
						{/* <SideBar_Item
							item={{ title: "Join Community", url: "/join", icon: LogIn }}
						/> */}
					</SidebarMenu>
				</SidebarGroup>
			</SidebarContent>
			<SidebarFooter className="pb-6 px-5">
				<SidebarMenu>
					<SidebarMenuItem>
						<SidebarMenuButton
							asChild
							className="rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors h-14 px-3 cursor-pointer"
							onClick={logout}
						>
							<div className="flex items-center gap-5 w-full">
								<LogOut className="w-[26px] h-[26px] stroke-[2px]" />
								<span className="text-[16px] font-semibold">Log Out</span>
							</div>
						</SidebarMenuButton>
					</SidebarMenuItem>
				</SidebarMenu>
			</SidebarFooter>
		</Sidebar>
	);
}

function SideBar_Item({ collapsed, isActive, item }) {
	return (
		<Tooltip>
			<TooltipTrigger asChild>
				<SidebarMenuItem key={item.title}>
					<SidebarMenuButton
						isActive={isActive}
						asChild
						className={`
							rounded-lg transition-all duration-200 h-[52px] px-3
							${isActive
								? "text-primary bg-primary/10"
								: "text-muted-foreground hover:bg-muted hover:text-foreground"
							}
						`}
					>
						<Link href={item.url} className="flex items-center gap-5">
							<item.icon
								className={`w-[26px] h-[26px] ${isActive ? "stroke-[2.5px]" : "stroke-[2px]"}`}
							/>
							<span
								className={`text-[16px] tracking-wide ${isActive ? "font-bold" : "font-semibold"}`}
							>
								{item.title}
							</span>
						</Link>
					</SidebarMenuButton>
				</SidebarMenuItem>
			</TooltipTrigger>
			{collapsed && (
				<TooltipContent side="right">
					<p>{item.title}</p>
				</TooltipContent>
			)}
		</Tooltip>
	);
}
