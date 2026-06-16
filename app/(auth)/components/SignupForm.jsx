'use client'
import { useState } from "react"
import { AuthInput } from "./AuthInput"
import { AuthButton } from "./AuthButton"
import { GoogleButton } from "./GoogleButton"
import { Divider } from "./Divider"

export  function SignupForm({ onSwitchToLogin }) {
  const [email, setEmail] = useState("")
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")

  const handleSubmit = e => {
    e.preventDefault()
    console.log("Signup:", { email, username, password })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <AuthInput
        label="Email"
        type="email"
        placeholder="Enter your email"
        value={email}
        onChange={e => setEmail(e.target.value)}
        required
      />

      <AuthInput
        label="Username"
        type="text"
        placeholder="Choose a username"
        value={username}
        onChange={e => setUsername(e.target.value)}
        required
      />

      <AuthInput
        label="Password"
        type="password"
        placeholder="Create a password"
        value={password}
        onChange={e => setPassword(e.target.value)}
        required
      />

      <AuthButton type="submit">Sign Up</AuthButton>

      <Divider />

      <GoogleButton>Sign up with Google</GoogleButton>

      <p className="text-center text-muted-foreground text-sm pt-2">
        Already have an account?{" "}
        <button
          type="button"
          onClick={onSwitchToLogin}
          className="text-primary hover:underline font-medium"
        >
          Login
        </button>
      </p>
    </form>
  )
}
