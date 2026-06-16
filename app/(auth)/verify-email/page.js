import { apiFetch } from "@/lib/api";
import { verifySession } from "@/lib/session";
import { redirect } from "next/navigation";
import VerifyEmailPage from "./client";

export default async function VerifyEmail() {
	const session = await verifySession();
	if (!session.authenticated) {
		redirect("/login");
	}else if (session.user.email_verified){
		redirect("/home")
	}
	return <VerifyEmailPage />;
}
