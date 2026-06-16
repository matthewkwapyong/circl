"use client"
import { usePathname, useSearchParams } from "next/navigation";


export default function VerifyPage() {
	const params = useSearchParams()
	const token = params.get("token")
	return <div>
	{token}
	</div>;
}
