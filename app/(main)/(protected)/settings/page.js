import { verifySession } from "@/lib/session";

export default async function SettingsPage() {
    await verifySession();
    return (
        <div>
            Settings
        </div>
    )
}