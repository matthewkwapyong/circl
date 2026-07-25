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
		const pathname = (await headers()).get("x-pathname") ?? "";
		const cookieStore = await cookies();
		const access_token = cookieStore.get("access_token");

		const isAuthRoute =
			!pathname ||
			pathname.startsWith("/login") ||
			pathname.startsWith("/signup") ||
			pathname.startsWith("/forgot-password") ||
			pathname.startsWith("/password-reset") ||
			pathname.startsWith("/verify") ||
			pathname.startsWith("/terms") ||
			pathname.startsWith("/privacy") ||
			pathname === "/";
		if (!access_token) {
			if (!isAuthRoute) {
				redirect(`/refresh?redirect=${encodeURIComponent(pathname)}`);
			}
			return { authenticated: false };
		}
		const res = await fetch(`${process.env.BACKEND_URL}/auth/verifySession`, {
			headers: {
				authorization: `Bearer ${access_token?.value}`,
			},
			cache: "no-store",
		});

		if (res.status === 401) {
			if (!isAuthRoute) {
				redirect(`/refresh?redirect=${encodeURIComponent(pathname)}`);
			}
			return { authenticated: false };
		}

		if (!res.ok) return { authenticated: false };
		const user = await res.json();
		return { authenticated: true, user: user };

	} catch (error) {
		if (error.digest?.startsWith('NEXT_REDIRECT')) {
			throw error;
		}
		return { authenticated: false };
	}
});
export const clearSession = async () => {
	const cookieStore = await cookies();
	cookieStore.delete("access_token");
	cookieStore.delete("refresh_token");
	redirect("/login");
};
