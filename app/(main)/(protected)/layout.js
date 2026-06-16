import { SessionProvider } from "@/components/sessionProvider";
import { verifySession } from "@/lib/session";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "../components/sidebar";
import { TopBar } from "../components/topbar";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { WsProvider } from "../components/ws-provider";
export default async function ProtectedRoute({ children }) {
	const session = await verifySession();
	if (!session.user.email_verified) {
		return redirect("/verify-email")
	}
	if (session.user.username == null) {
		redirect("/complete-profile")
	}
	return (
		<div>
			<SessionProvider user={session.user} />
			<SidebarProvider>
				<TopBar />
				<AppSidebar />
				<SidebarInset className="pt-16">
					<WsProvider>
						{children}
					</WsProvider>
				</SidebarInset>
			</SidebarProvider>
		</div>
	);
}
