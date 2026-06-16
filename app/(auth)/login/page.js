"use client";
import Link from "next/link";
import { use, useEffect, useState } from "react";
import { LoginForm } from "../components/LoginForm";
import { SignupForm } from "../components/SignupForm";
import { useActionState, startTransition } from "react";

import { AuthInput } from "../components/AuthInput";
import { AuthButton } from "../components/AuthButton";
import { GoogleButton } from "../components/GoogleButton";
import { Divider } from "../components/Divider";
import LoadingSpinner from "@/components/LoadingSpinner";
import { Login } from "../action";
const initialState = {
	error: false,
	message: "",
};

export default function LoginPage() {
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");

	const [state, formAction, pending] = useActionState(Login, initialState);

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
					{/* Tab Switcher */}
					<div className="flex justify-center  mb-8">
						<label className="font-semibold font-serif text-4xl">Login</label>
					</div>
					<form action={formAction} className="space-y-5">
						{state?.error === "INVALID_CREDENTIALS" && pending == false && (
							<div className="p-3 bg-red-500/10 border border-red-500/20 rounded-md text-red-500 text-sm text-center">
								Invalid email or password. Please try again.
							</div>
						)}
						{state?.error === "EMAIL_NOT_VERIFIED" && pending == false && (
							<div className="p-3 bg-red-500/10 border border-red-500/20 rounded-md text-red-500 text-sm text-center">
								{state?.message}
							</div>
						)}

						<AuthInput
							label="Email"
							type="email"
							name="email"
							placeholder="Enter your email"
							value={email}
							onChange={(e) => setEmail(e.target.value)}
							required
						/>

						<AuthInput
							label="Password"
							type="password"
							name="password"
							minLength={8}
							placeholder="Enter your password"
							value={password}
							onChange={(e) => setPassword(e.target.value)}
							required
						/>
						{state?.errors?.password && (
							<div>
								{state.errors.password.map((error) => (
									<label className="text-red-500" key={error.code}>{error.message}</label>
								))}
							</div>
						)}

						<div className="flex justify-end">
							<a
								href="/password-reset"
								className="text-sm text-primary hover:underline transition-colors"
							>
								Forgot password?
							</a>
						</div>
						<AuthButton type="submit" disabled={pending}>
							{pending ? <LoadingSpinner /> : <>Login</>}
						</AuthButton>

						<Divider />

						<GoogleButton onClick={loginWithGoogle}>
							Login with Google
						</GoogleButton>

						<p className="text-center text-muted-foreground text-sm pt-2">
							Don't have an account?{" "}
							<Link
								href={"/signup"}
								type="button"
								className="text-primary hover:underline font-medium"
							>
								Sign up
							</Link>
						</p>
					</form>
				</div>

				{/* Footer */}
				<p className="text-center text-muted-foreground text-sm mt-6 font-serif ">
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
