'use client'
import Link from "next/link";
import { useState } from "react";
import { LoginForm } from "./components/LoginForm";
import { SignupForm } from "./components/SignupForm";
import { Label } from "@radix-ui/react-select";
export default function Page() {
  const [isLogin, setIsLogin] = useState(true);
  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-8 font-sans">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex justify-center mb-8">
          <Link href="/">
          </Link>
        </div>

        {/* Auth Card */}
        <div className="bg-card rounded-2xl shadow-lg border border-border p-8">
          {/* Tab Switcher */}
          <div className="flex justify-center  mb-8">
            <label className="font-semibold font-serif text-4xl">
              {isLogin?
              "Login"
              :
              "Sign up"
              }
            </label>
          </div>
          {/* <div className="flex mb-8">
            <button
              onClick={() => setIsLogin(true)}
              className={`flex-1 pb-3 text-lg font-medium transition-all duration-200 border-b-2 ${
                isLogin
                  ? "border-primary text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              Login
            </button>
            <button
              onClick={() => setIsLogin(false)}
              className={` flex-1 pb-3 text-lg font-medium transition-all duration-200 border-b-2 ${
                !isLogin
                  ? "border-primary text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              Sign Up
            </button>
          </div>*/}

          {/* Forms */}
          {isLogin ? (
            <LoginForm onSwitchToSignup={() => setIsLogin(false)} />
          ) : (
            <SignupForm onSwitchToLogin={() => setIsLogin(true)} />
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
