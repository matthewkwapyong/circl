import { verifySession } from "@/lib/session";
import CompleteProfileClient from "./client";
import { redirect } from "next/navigation";

export default async function CompleteProfile() {
	const session = await verifySession()
	if (session.user.username !== null) {
		redirect("/home")
	}
	return <CompleteProfileClient />;
}
