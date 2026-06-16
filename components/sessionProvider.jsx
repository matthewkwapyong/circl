// components/SessionProvider.tsx
"use client";
import { useEffect } from "react";
import { useSessionStore } from "@/app/store/session";

export function SessionProvider({ user }) {
	const setUser = useSessionStore((s) => s.setUser);

	useEffect(() => {
		setUser(user);
	}, [user, setUser]);

	return null;
}
