"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Spinner } from "@/components/ui/spinner";
import { Input } from "@/components/ui/input";
import { AuthInput } from "../components/AuthInput";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/lib/auth-store";

export default function OAuthCallback() {
  const router = useRouter();
  const [user, setUser] = useState({});
  const [loading, setLoading] = useState(false);
  const setSession = useAuthStore((s) => s.setSession);

  // {"access_token":"eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJuZ3M0eHdjOTUzNDUwYXd2YTBybHdwbWwiLCJleHAiOjM1MzYwMzIyOTYsImlhdCI6MTc2NzcxMzc0OH0._KCh_v9qkmUzWCDgKwbejDHoJAHq1ytJL-hURFp-jSQ",
  // "user":{"id":"ngs4xwc953450awva0rlwpml","email":"kwapyong21@gmail.com","email_verified":true,"username":null}}
  useEffect(() => {
    async function fetchSession() {
      try {
        // Send request to backend to get access token
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/auth/verify-refresh`,
          {
            method: "GET",
            credentials: "include", // important! sends HttpOnly refresh cookie
          },
        );

        if (!res.ok) {
          router.push("/login");
          return;
        }
        const data = await res.json();
        // if (data?.user.username !== null) {
        //   return router.replace("/dashboard");
        // }
        setSession(data);
        setUser(data?.user);
        setLoading(false);

        // Redirect user to dashboard/homepage
        // router.replace("/dashboard");
      } catch (err) {
        console.error("OAuth callback failed:", err);
        router.replace("/login");
      }
    }

    // fetchSession();
  }, [router, setSession]);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6 relative overflow-x-hidden selection:bg-app-accent/20">
      <div>
        {/* Auth Card */}
        <div className="bg-card rounded-2xl shadow-lg border border-border p-2  md:p-5 italic">
          {loading ? <Spinner /> : <SetUsername />}
        </div>
      </div>
    </div>
  );
}

function SetUsername() {
  const router = useRouter();

  const [username, setUsername] = useState();
  let { accessToken, setSession, clearSession } = useAuthStore.getState();

  async function finishLogin(e) {
    e.preventDefault();
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/auth/complete-username`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ username }),
        credentials: "include",
      },
    );

    if (!res.ok) {
      router.push("/login");
      return;
    }
    router.push("/dashboard");
  }

  return (
    <div className="m-5">
      <div className="flex flex-col items-center  justify-center  m-7">
        <h2 className="text-3xl font-bold mb-2 italic tracking-tight leading-tight  ">
          One last thing...
        </h2>
        <p className="opacity-60 font-bold italic text-xs">
          Choose a username to represent you.
        </p>
      </div>
      <form className="space-y-5 w-full" onSubmit={finishLogin}>
        <AuthInput
          label="What should we call you?"
          type="text"
          placeholder="@username"
          value={username}
          onChange={(e) => {
            setUsername(e.target.value);
          }}
          required
        />
        <div className="pt-4 space-y-4">
          <Button
            className={
              "w-full bg-primary hover:bg-primary/90 text-primary-foreground italic font-semibold rounded-2xl py-6"
            }
            type="submit"
            onClick={finishLogin}
            variant="primary"
          >
            Complete setup
          </Button>
        </div>
      </form>
      <div class="mt-8 text-center">
        <p class="text-xs italic opacity-40 px-4">
          By clicking complete, you agree to our editorial guidelines and
          publishing terms.
        </p>
      </div>
    </div>
  );
}
