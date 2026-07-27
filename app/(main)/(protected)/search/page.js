import React, { Suspense } from "react";
import SearchClient from "./client";
import { Loader2 } from "lucide-react";

export const metadata = {
	title: "Search | Circl",
	description: "Search communities, posts, and discussions on Circl.",
};

export default function SearchPage() {
	return (
		<Suspense fallback={
			<div className="w-full min-h-screen flex items-center justify-center">
				<Loader2 className="h-8 w-8 animate-spin text-white/40" />
			</div>
		}>
			<SearchClient />
		</Suspense>
	);
}
