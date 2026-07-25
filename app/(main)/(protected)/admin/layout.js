import { verifySession } from "@/lib/session";
import { redirect } from "next/navigation";

export default async function AdminLayout({ children }) {
    const session = await verifySession();
    console.log(session)
    if (!session?.authenticated) {
        redirect("/login");
    }

    const roles = session.user?.roles || [];
    const isAdmin = roles.includes("admin") || roles.includes("creator"); // allow admin role

    if (!isAdmin) {
        // redirect("/home");
    }

    return (
        <div className="w-full min-h-screen text-[#F2F1ED]">
            {children}
        </div>
    );
}
