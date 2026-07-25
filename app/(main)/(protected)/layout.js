import { SessionProvider } from "@/components/sessionProvider";
import { verifySession } from "@/lib/session";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "../components/sidebar";
import { TopBar } from "../components/topbar";
import { BottomBar } from "../components/bottombar";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { WsProvider } from "../components/ws-provider";

export default async function ProtectedRoute({ children }) {
	const session = await verifySession();
	console.log(session)
	if (!session?.authenticated) {
		redirect("/login");
	}
	if (!session.user.email_verified) {
		return redirect("/verify-email");
	}
	if (session.user.username == null) {
		redirect("/complete-profile");
	}
	return (
		<SidebarProvider
	
			style={{
				"--sidebar-width": "16rem",
			}}
		>
			<div className="w-full min-h-screen flex flex-col">
				<SessionProvider user={session.user} />
				<TopBar />
				<div className="flex flex-1 w-full">
					<AppSidebar />
					<SidebarInset>
						<WsProvider>
							{/* <div className="w-full pb-16 md:pb-0"> */}
							{children}
							{/* </div> */}
						</WsProvider>
					</SidebarInset>
				</div>
				<BottomBar />
			</div>
		</SidebarProvider>
	);
}
