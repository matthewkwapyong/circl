"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { headers } from "next/headers";

// export type SessionUser = {
// 	id: string;
// 	firstname: string;
// 	lastname: string;
// 	email: string;
// 	username: String;
// 	email_verified: boolean;
// };

export const verifySession = cache(async () => {
	try {
		const pathname = (await headers()).get("x-pathname") ?? "/home";
		const cookieStore = await cookies();
		const access_token = cookieStore.get("access_token");
		if (!access_token) {
			redirect(`/refresh?redirect=${encodeURIComponent(pathname)}`);
		}
		const res = await fetch(`${process.env.BACKEND_URL}/auth/verifySession`, {
			headers: {
				authorization: `Bearer ${access_token?.value}`,
			},
			cache: "no-store",
		});
		if (res.status === 401) {
			redirect("/refresh?redirect=" + pathname);
		}
		if (!res.ok && access_token) redirect("/error");
		const user = await res.json();
		return { authenticated: true, user: user };

	} catch (error) {
		redirect("/error");
	}
});
export const clearSession = async () => {
	const cookieStore = await cookies();
	cookieStore.delete("access_token");
	cookieStore.delete("refresh_token");
	redirect("/login");
};
