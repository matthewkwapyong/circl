import { verifySession } from "@/lib/session";
import { redirect } from "next/navigation";

export default async function RootLayout({ children }) {
  // const session = await verifySession();
  // if (session.authenticated) {
  // 	redirect("/home")
  // }
  const session = await verifySession();
  if (!session.authenticated) {
    redirect("/login");
  } else if (session.user.email_verified) {
    redirect("/home")
  }

  return (
    <>
      <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] bg-app-secondary/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-app-accent/5 rounded-full blur-[120px] pointer-events-none" />
      {children}
    </>
  );
}
