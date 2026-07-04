"use client";
import Link from "next/link";
import { useState } from "react";
import { AuthInput } from "../components/AuthInput";
import { AuthButton } from "../components/AuthButton";
import { apiPost } from "@/lib/api";

export default function PasswordResetPage({ token }) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [sent, setSent] = useState(false)
    const [state, setState] = useState(null)
    async function handleEmailSubmit(e) {
        e.preventDefault()
        try {
            const req = await apiPost("/auth/password-reset-request", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({ email }),
            })
            const data = await req.json()
            if (req.status === 200) {
                setSent(true)
            }
            if (!req.ok) {
                throw new Error(data.message || `API Error: ${req.status}`);
            }
            return data
        } catch (error) {
            // console.error(error)
        }
    }

    async function handlePasswordReset(e) {
        e.preventDefault()
        if (confirmPassword !== password) {
            return
        }
        try {
            const req = await apiPost("/auth/password-reset", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({ token, new_password:password }),
            })
            const data = await req.json()
            if (req.status === 200) {
                setSent(true)
            }
            setState(data)
            if (!req.ok) {
                throw new Error(data.message || `API Error: ${req.status}`);
            }
            return data
        } catch (error) {
            // console.log(error)
        }
    }

    // Toggle this to true to preview the "set new password" step
    const hasToken = token;

    if (hasToken) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center px-4 py-8">
                <div className="w-full max-w-md">
                    <div className="bg-card rounded-2xl shadow-lg border border-border p-8">
                        {sent ? (
                            <div className="flex flex-col items-center justify-center py-8 text-center space-y-4">
                                <div className="w-16 h-16 bg-green-500/10 text-green-500 rounded-full flex items-center justify-center mb-2">
                                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                                    </svg>
                                </div>
                                <h2 className="text-2xl font-serif font-semibold text-foreground">
                                    Password changed!
                                </h2>
                                <p className="text-muted-foreground text-sm">
                                    Your password has been updated successfully. You can now log in with your new password.
                                </p>
                                <Link
                                    href="/login"
                                    className="mt-2 w-full bg-primary text-primary-foreground font-semibold py-2 px-4 rounded-md hover:opacity-90 transition-opacity flex justify-center items-center"
                                >
                                    Log in
                                </Link>
                            </div>
                        ) : (
                            <>
                                <div className="flex justify-center mb-8">
                                    <label className="font-semibold font-serif text-4xl">
                                        New password
                                    </label>
                                </div>

                                <p className="text-muted-foreground text-sm text-center mb-6">
                                    Choose a strong new password for your account.
                                </p>

                                {state?.error && (
                                    <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-md text-red-500 text-sm text-center mb-4">
                                        {state.message}
                                    </div>
                                )}

                                <form className="space-y-5" onSubmit={handlePasswordReset}>
                                    <AuthInput
                                        label="New password"
                                        type="password"
                                        name="password"
                                        placeholder="Enter new password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                    />
                                    <AuthInput
                                        label="Confirm password"
                                        type="password"
                                        name="confirmPassword"
                                        placeholder="Confirm new password"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        required
                                    />

                                    <AuthButton type="submit">Reset password</AuthButton>

                                    <p className="text-center text-muted-foreground text-sm pt-2">
                                        Remember it?{" "}
                                        <Link href="/login" className="text-primary hover:underline font-medium">
                                            Log in
                                        </Link>
                                    </p>
                                </form>
                            </>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background flex items-center justify-center px-4 py-8">
            <div className="w-full max-w-md">
                {sent ?

                    <div className="bg-card rounded-2xl shadow-lg border border-border p-8">
                        <div className="flex flex-col items-center justify-center py-8 text-center space-y-4">
                            {/* Icon */}
                            <div className="w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-2">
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
                                        d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                                    />
                                </svg>
                            </div>

                            <h2 className="text-2xl font-serif font-semibold text-foreground">
                                Check your inbox
                            </h2>

                            <p className="text-muted-foreground text-sm">
                                We've sent a password reset link to{" "}
                                <span className="text-foreground font-medium">{email}</span>.
                                It may take a few minutes to arrive.
                            </p>

                            <Link
                                href="/login"
                                className="mt-2 w-full bg-primary text-primary-foreground font-semibold py-2 px-4 rounded-md hover:opacity-90 transition-opacity flex justify-center items-center"
                            >
                                Back to login
                            </Link>
                        </div>
                    </div>
                    :

                    <div className="bg-card rounded-2xl shadow-lg border border-border p-8">
                        <div className="flex justify-center mb-8">
                            <label className="font-semibold font-serif text-4xl">
                                Reset password
                            </label>
                        </div>

                        <p className="text-muted-foreground text-sm text-center mb-6">
                            Enter your email and we'll send you a link to reset your password.
                        </p>

                        <form className="space-y-5" onSubmit={handleEmailSubmit}>
                            <AuthInput
                                label="Email"
                                type="email"
                                name="email"
                                placeholder="Enter your email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />

                            <AuthButton type="submit">Send reset link</AuthButton>

                            <p className="text-center text-muted-foreground text-sm pt-2">
                                Remember it?{" "}
                                <Link
                                    href="/login"
                                    className="text-primary hover:underline font-medium"
                                >
                                    Log in
                                </Link>
                            </p>
                        </form>
                    </div>
                }
            </div>
        </div>
    );
}
