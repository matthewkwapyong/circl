import { NextResponse } from "next/server";
import { cookies } from "next/headers";
const AUTH_PATHS = ["/login", "/signin"];
const PRIVATE_PATHS = ["/home", "/dashboard"];

export default async function proxy(request) {
	const { pathname } = request.nextUrl;
	const cookieStore = await cookies();

	const accessToken = request.cookies.get("access_token")?.value || cookieStore.get("access_token")?.value;
	const headers = new Headers(request.headers);
	headers.set("x-pathname", request.nextUrl.pathname);

	if (AUTH_PATHS.includes(pathname) && accessToken) {
		// return NextResponse.next();
		return NextResponse.redirect(new URL("/home", request.url));
	}
	if (PRIVATE_PATHS.includes(pathname) && !accessToken) {
		const path = request.nextUrl.pathname;
		return NextResponse.redirect(
			new URL(
				`/refresh?redirect=${encodeURIComponent(path)}`,
				request.url,
			),
		);
	}
	return NextResponse.next({
		request: {
			headers,
		},
	});
}

// Routes Proxy should not run on
export const config = {
	matcher: ["/((?!api|refresh|_next/static|_next/image|.*\\.png$).*)"]
};
