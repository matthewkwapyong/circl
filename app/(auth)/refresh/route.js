import { internalFetch } from "@/lib/internal-fetch";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function GET(req) {
	const cookieStore = await cookies();
	const refresh_token = cookieStore.get("refresh_token")?.value;
	const redirectTo = req.nextUrl.searchParams.get("redirect") || "/home";
	
	if (!refresh_token) {
		return redirect("/login");
	}
	const res = await internalFetch(
		`${process.env.BACKEND_URL}/auth/verify-refresh`,
		{
			method: "POST",
			headers: {
				Authorization: `Bearer ${refresh_token}`,
			},
		},
	);
	if (!res.ok) return redirect("/login");

	const tokens = await res.json();

	cookieStore.set("access_token", tokens.access_token, {
		httpOnly: true,
		secure: process.env.NODE_ENV === "production",
		sameSite: "strict",
		path: "/", // Next.js server can read this anywhere
		maxAge: 60 * 15, // 15 min
	});
	cookieStore.set("refresh_token", tokens.refresh_token, {
		httpOnly: true,
		secure: process.env.NODE_ENV === "production",
		sameSite: "strict",
		path: "/refresh", // only ever sent to this one endpoint
		maxAge: 60 * 60 * 24 * 7, // 7 days
	});

	if (!redirectTo) return new Response(null, { status: 204 });
	redirect(redirectTo);
}

export async function DELETE() {
	const cookieStore = await cookies();
	const refresh_token = cookieStore.get("refresh_token")?.value;

	// Contact backend to invalidate token
	const res = await internalFetch(`${process.env.BACKEND_URL}/auth/logout`, {
		method: "POST",
		headers: {
			Authorization: `Bearer ${refresh_token}`,
		},
	});
	cookieStore.delete("access_token");
	cookieStore.delete("refresh_token");
	
	// cookieStore.set("refresh_token", "", {
	// 	httpOnly: true,
	// 	secure: process.env.NODE_ENV === "production",
	// 	sameSite: "strict",
	// 	path: "/refresh", // only ever sent to this one endpoint
	// 	maxAge: 60 * 60 * 24 * 7, // 7 days
	// });

	const response = new Response(null, { status: 200 });
	return response;
}
