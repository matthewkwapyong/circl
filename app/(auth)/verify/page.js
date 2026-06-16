import { internalFetch } from "@/lib/internal-fetch";
import Link from "next/link";
import { verifySession } from "@/lib/session";
import { redirect } from "next/navigation";

export default async function Verify({ searchParams }) {
	let { token } = await searchParams;
	const session = await verifySession();
	// if (session.user?.email_verified == true) {
	// 	return redirect("/home");
	// }

	let req = await internalFetch(
		`${process.env.BACKEND_URL}/auth/verify-email?token=${token}`,
	);
	let response = await req.json();

	// const isSuccess = response.status === "success";
	const isSuccess = response.status === "success";

	return (
		<div className="min-h-screen bg-background flex items-center justify-center px-4 py-8">
			<div className="w-full max-w-md">
				<div className="bg-card rounded-2xl shadow-lg border border-border p-8">
					<div className="flex flex-col items-center justify-center py-8 text-center space-y-4">
						{/* Icon */}
						<div
							className={`w-16 h-16 rounded-full flex items-center justify-center mb-2 ${
								isSuccess
									? "bg-green-500/10 text-green-500"
									: "bg-red-500/10 text-red-500"
							}`}
						>
							{isSuccess ? (
								<svg
									className="w-8 h-8"
									fill="none"
									stroke="currentColor"
									viewBox="0 0 24 24"
								>
									<path
										strokeLinecap="round"
										strokeLinejoin="round"
										strokeWidth="2"
										d="M5 13l4 4L19 7"
									/>
								</svg>
							) : (
								<svg
									className="w-8 h-8"
									fill="none"
									stroke="currentColor"
									viewBox="0 0 24 24"
								>
									<path
										strokeLinecap="round"
										strokeLinejoin="round"
										strokeWidth="2"
										d="M6 18L18 6M6 6l12 12"
									/>
								</svg>
							)}
						</div>

						{/* Heading */}
						<h2 className="text-2xl font-serif font-semibold text-foreground">
							{isSuccess ? "Email verified!" : "Verification failed"}
						</h2>

						{/* Subtitle */}
						<p className="text-muted-foreground text-sm">
							{isSuccess
								? "Your email has been successfully verified. You're all set."
								: response.message || "This link may be invalid or expired."}
						</p>

						{/* CTA */}
						<Link
							href={
								session.authenticated && isSuccess
									? "/home"
									: session.authenticated
									? "/verify-email"
									: "/login"
							}
							className="mt-2 w-full bg-primary text-primary-foreground font-semibold py-2 px-4 rounded-md hover:opacity-90 transition-opacity flex justify-center items-center"
						>
							{session.authenticated && isSuccess
								? "Go to home"
								: session.authenticated
								? "Resend verification email"
								: "Log in"}
						</Link>
					</div>
				</div>
			</div>
		</div>
	);
}
