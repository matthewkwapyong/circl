import { verifySession } from "@/lib/session";
import { SettingsNav } from "./settings-nav";

export default async function SettingsLayout({ children }) {
	return (
		<div className="w-full min-h-screen bg-background pb-24 px-4 sm:px-6 pt-6">
			<h1 className="serif font-serif text-[30px] font-medium mb-3 ">Settings</h1>
			<div className="max-w-5xl grid gap-6 md:gap-8 md:grid-cols-[200px_minmax(0,1fr)] lg:grid-cols-[220px_minmax(0,1fr)] w-full">
				<SettingsNav />
				<div className="min-w-0">
					{children}
				</div>
			</div>
		</div>
	);
}
