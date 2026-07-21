import { verifySession } from "@/lib/session";
import CompleteProfileClient from "./client";
import { redirect } from "next/navigation";

export default async function CompleteProfile() {
	const session = await verifySession();
	if (!session?.authenticated) {
		redirect("/login");
	}
	if (session.user?.username !== null) {
		redirect("/home");
	}
	return <CompleteProfileClient />;
}
