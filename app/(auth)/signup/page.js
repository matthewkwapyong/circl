"use client";
import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { LoginForm } from "../components/LoginForm";
import { SignupForm } from "../components/SignupForm";

import { AuthInput } from "../components/AuthInput";
import { AuthButton } from "../components/AuthButton";
import { GoogleButton } from "../components/GoogleButton";
import { Divider } from "../components/Divider";
import LoadingSpinner from "@/components/LoadingSpinner";
import { signup } from "../action";
const initialState = {
	error: null,
	message: "",
};

export default function SignupPage() {
	const [firstname, setFirstname] = useState("");
	const [lastname, setLastname] = useState("");
	const [email, setEmail] = useState("");
	const [username, setUsername] = useState(null);
	const [password, setPassword] = useState("");
	const [loading, setLoading] = useState(false);
	const [success, setsuccess] = useState(false);
	const [state, formAction, pending] = useActionState(signup, initialState);

	const handleSubmit = async (e) => {
		e.preventDefault();
		// console.log("Signup:", { firstname, lastname, email, username, password });
		setLoading(true);
		try {
			const body = {
				firstname,
				lastname,
				email,
				username,
				password,
			};
			const req = await fetch(
				`${process.env.NEXT_PUBLIC_API_URL}/auth/register`,
				{
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify(body),
				},
			);
			const data = await req.json();
			setLoading(false);
			setsuccess(true);
		} catch (error) {
			setLoading(false);
			console.error(error);
		}
	};
	function loginWithGoogle() {
		window.location.href =
			process.env.NEXT_PUBLIC_API_URL + "/auth/oauth/google";
	}
	return (
		<div className="min-h-screen bg-background flex items-center justify-center px-4 py-8 ">
			<div className="w-full max-w-md">
				{/* Logo */}
				<div className="flex justify-center mb-8">
					<Link href="/"></Link>
				</div>

				{/* Auth Card */}
				<div className="bg-card rounded-2xl shadow-lg border border-border p-8">
					{!pending && state?.status == "success" ? (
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
							<Link
								href="/auth/login"
								className="w-full bg-primary text-primary-foreground font-semibold py-2 px-4 rounded-md hover:opacity-90 transition-opacity flex justify-center items-center"
							>
								Return to Login
							</Link>
						</div>
					) : (
						<>
							{/* Tab Switcher */}
							<div className="flex justify-center  mb-8">
								<label className="font-semibold font-serif text-4xl">
									Sign Up
								</label>
							</div>
							<form action={formAction} className="space-y-5">
								{state?.error && pending == false && (
									<div className="p-3 bg-red-500/10 border border-red-500/20 rounded-md text-red-500 text-sm text-center">
										{state.message}
									</div>
								)}
								<AuthInput
									label="First name"
									type="text"
									name="firstname"
									placeholder="Enter your first name"
									value={firstname}
									onChange={(e) => setFirstname(e.target.value)}
									required
								/>
								<AuthInput
									label="Last name"
									type="text"
									name="lastname"
									placeholder="Enter your last name"
									value={lastname}
									onChange={(e) => setLastname(e.target.value)}
									required
								/>
								<AuthInput
									label="Email"
									type="email"
									name="email"
									placeholder="Enter your email"
									value={email}
									onChange={(e) => setEmail(e.target.value)}
									required
								/>

								{/* <AuthInput
									label="Username"
									type="text"
									name="username"
									placeholder="Choose a username"
									value={username}
									onChange={(e) => setUsername(e.target.value)}
									required
								/>*/}

								<AuthInput
									label="Password"
									type="password"
									name="password"
									placeholder="Create a password"
									value={password}
									onChange={(e) => setPassword(e.target.value)}
									required
								/>

								<AuthButton type="submit" disabled={pending}>
									{pending ? <LoadingSpinner /> : <>Sign Up</>}
								</AuthButton>

								<Divider />

								<GoogleButton onClick={loginWithGoogle}>Sign up with Google</GoogleButton>

								<p className="text-center text-muted-foreground text-sm pt-2">
									Already have an account?{" "}
									<Link
										href={"/login"}
										className="text-primary hover:underline font-medium"
									>
										Login
									</Link>
								</p>
							</form>
						</>
					)}
				</div>

				{/* Footer */}
				<p className="text-center text-muted-foreground text-sm mt-6">
					By continuing, you agree to our{" "}
					<Link href="/terms" className="text-foreground hover:underline">
						Terms of Service
					</Link>{" "}
					and{" "}
					<Link href="/privacy" className="text-foreground hover:underline">
						Privacy Policy
					</Link>
				</p>
			</div>
		</div>
	);
}
