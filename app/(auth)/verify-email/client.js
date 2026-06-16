"use client";
import { apiFetch } from "@/lib/api";
import { useState, useEffect } from "react";

export default function VerifyEmailPage() {
	const [cooldown, setCooldown] = useState(60);
	const [sending, setSending] = useState(false);
	const [message, setMessage] = useState(null);
	useEffect(() => {
		if (cooldown <= 0) return;
		const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
		return () => clearTimeout(timer);
	}, [cooldown]);
	async function handleResend() {
		setSending(true);
		setMessage(null);

		try {
			const res = await apiFetch(`/auth/resend-verification`, {
				method: "POST",
			});

			if (res.ok) {
				setMessage("Email sent. Check your inbox.");
				setCooldown(60); // reset cooldown
			} else {
				const data = await res.json();
				setMessage(data.message ?? "Something went wrong");
			}
		} finally {
			setSending(false);
		}
	}

	return (
		<div className="min-h-screen bg-background flex items-center justify-center px-4 py-8 ">
			<div className="w-full max-w-md">
				<div className="bg-card rounded-2xl shadow-lg border border-border p-8">
					<div className="flex flex-col items-center justify-center py-8 text-center space-y-4">
						<div className="w-16 h-16 bg-green-500/10 text-green-500 rounded-full flex items-center justify-center mb-2">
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
						</div>
						<h2 className="text-2xl font-serif font-semibold text-foreground">
							Registration successful!
						</h2>
						<p className="text-muted-foreground text-sm pb-4">
							Please check your email to verify your account.
						</p>

						<button
							onClick={handleResend}
							disabled={cooldown > 0 || sending}
							className="w-full bg-primary text-primary-foreground font-semibold py-2 px-4 rounded-md hover:opacity-90 transition-opacity flex justify-center items-center"
						>
							{cooldown > 0
								? `Resend in ${cooldown}s`
								: sending
									? "Sending..."
									: "Resend email"}
						</button>
					</div>
				</div>
			</div>
		</div>
	);
}
