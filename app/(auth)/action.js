"use server";
import { internalFetch } from "@/lib/internal-fetch";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
export async function Login(prevState, formData) {
	const email = formData?.get("email");
	const password = formData?.get("password");
	const cookieStore = await cookies();
	let redir = false;
	try {
		const body = {
			email,
			password,
		};
		const req = await internalFetch(`${process.env.BACKEND_URL}/auth/login`, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			credentials: "include",
			body: JSON.stringify(body),
		});
		const data = await req.json();
		if (!req.ok) {
			return data;
		}
		if (data?.error) {
			return data;
		}
		const { access_token, refresh_token } = data;
		cookieStore.set("access_token", access_token, {
			httpOnly: true,
			secure: process.env.NODE_ENV === "production",
			sameSite: "strict",
			path: "/", // Next.js server can read this anywhere
			maxAge: 60 * 1, // 15 min
		});

		cookieStore.set("refresh_token", refresh_token, {
			httpOnly: true,
			secure: process.env.NODE_ENV === "production",
			sameSite: "strict",
			path: "/refresh", // only ever sent to this one endpoint
			maxAge: 60 * 60 * 24 * 7, // 7 days
		});
		redir = true;
	} catch (error) {
		console.error(error);
		return {
			error: true,
			message: "Internal Server Error",
		};
	}
	if (redir) {
		redirect("/home");
	}
	// const res = await fetch();
}
export async function signup(prevState, formData) {
	const firstname = formData?.get("firstname");
	const lastname = formData?.get("lastname");
	const username = formData?.get("username");
	const email = formData?.get("email");
	const password = formData?.get("password");
	const cookieStore = await cookies();
	let redir = false;
	try {
		const body = {
			firstname,
			lastname,
			email,
			username,
			password,
		};
		const req = await internalFetch(
			`${process.env.NEXT_PUBLIC_API_URL}/auth/register`,
			{
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(body),
			},
		);
		const data = await req.json();
		if (!req.ok) return data;
		if (req.status == 201) {
			const { access_token, refresh_token } = data;
			cookieStore.set("access_token", access_token, {
				httpOnly: true,
				secure: process.env.NODE_ENV === "production",
				sameSite: "strict",
				path: "/", // Next.js server can read this anywhere
				maxAge: 60 * 15, // 15 min
			});

			cookieStore.set("refresh_token", refresh_token, {
				httpOnly: true,
				secure: process.env.NODE_ENV === "production",
				sameSite: "strict",
				path: "/refresh", // only ever sent to this one endpoint
				maxAge: 60 * 60 * 24 * 7, // 7 days
			});
			redir = true;
		}
	} catch (error) {
		console.error(error);
		return {
			error: true,
			message: "Internal Server Error",
		};
	}
	if (redir) {
		redirect("/verify-email");
	}
}
export async function completeProfile(prevState, formData) {
	const cookieStore = await cookies();
	const username = formData?.get("username");
	const file = formData?.get("file");
	const access_token = cookieStore.get("access_token")?.value;
	if (!access_token) {
		return {
			error: true,
			message: "Unauthorized",
		};
	}

	try {
		const body = {
			username,
			// bio,
			file,
		};
		const req = await internalFetch(
			`${process.env.NEXT_PUBLIC_API_URL}/auth/complete-username`,
			{
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					Authorization: `Bearer ${access_token}`,
				},
				body: JSON.stringify(body),
			},
		);
		const data = await req.json();
		return data;
	} catch (error) {
		console.error(error);
		return {
			error: true,
			message: "Internal Server Error",
		};
	}
}
