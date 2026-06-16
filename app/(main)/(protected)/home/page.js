"use client"
import { useSessionStore } from "@/app/store/session"

export default function Home() {
	const user = useSessionStore((state) => state.user)
	return (
		<div>
			Hello {user?.firstname}
		</div>
	)
}