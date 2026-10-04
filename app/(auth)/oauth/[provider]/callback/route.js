// app/api/auth/refresh/route.ts
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { internalFetch } from "@/lib/internal-fetch";

export async function GET(request, { params }) {
	const { provider } = await params;
	const searchParams = request.nextUrl.searchParams;
	const code = searchParams.get("code");
	const state = searchParams.get("state");
	const contructed_query = `code=${code}&state=${state}`;

	const userAgent = request.headers.get("user-agent");
	const ip =
		request.headers.get("x-forwarded-for") ?? request.headers.get("x-real-ip");
	const acceptLanguage = request.headers.get("accept-language");

	const response = await internalFetch(
		`${process.env.BACKEND_URL}/auth/oauth/${provider}/callback?${contructed_query}`,
	);
	console.log(response)
	if (!response.ok) {
		return redirect("/login");
	}
	const data = await response.json();
	const { access_token, refresh_token } = data
	const responseRedirect = NextResponse.redirect(new URL("/home", request.url));
	responseRedirect.cookies.set(
		"access_token", access_token, {
		httpOnly: true,
		secure: process.env.NODE_ENV === "production",
		sameSite: "lax",
		path: "/", // Next.js server can read this anywhere
		maxAge: 60 * 15, // 15 min
	}
	)
	responseRedirect.cookies.set(
		"refresh_token", refresh_token, {
		httpOnly: true,
		secure: process.env.NODE_ENV === "production",
		sameSite: "lax",
		path: "/refresh", // only ever sent to this one endpoint
		maxAge: 60 * 60 * 24 * 7, // 7 days
	}
	)
	return responseRedirect
	// const cookieStore = await cookies();
	// cookieStore.set("access_token", access_token, {
	// 	httpOnly: true,
	// 	secure: false,
	// 	sameSite: "strict",
	// 	path: "/", // Next.js server can read this anywhere
	// 	maxAge: 60 * 15, // 15 min
	// });

	// cookieStore.set("refresh_token", refresh_token, {
	// 	httpOnly: true,
	// 	secure: false,
	// 	sameSite: "strict",
	// 	path: "/refresh", // only ever sent to this one endpoint
	// 	maxAge: 60 * 60 * 24 * 7, // 7 days
	// });
	// return redirect("/home");
}
