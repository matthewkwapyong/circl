"use client";

import { useActionState, useState, useEffect } from "react";
import { AuthInput } from "../../(auth)/components/AuthInput";
import { AuthButton } from "../../(auth)/components/AuthButton";
import LoadingSpinner from "@/components/LoadingSpinner";
import { apiFetch } from "@/lib/api";
import { Camera } from "lucide-react";
import { completeProfile } from "../../(auth)/action";
import { fa } from "zod/v4/locales";
import { set } from "react-hook-form";
import { SessionProvider } from "@/components/sessionProvider";
import { redirect } from "next/navigation";

export default function CompleteProfileClient() {
	const [username, setUsername] = useState("");
	const [bio, setBio] = useState("");
	const [file, setFile] = useState(null);
	const [preview, setPreview] = useState(null);
	const [pending, setPending] = useState(false);
	const [state, setState] = useState(null);
	const handleFileChange = (e) => {
		const selectedFile = e.target.files[0];
		if (selectedFile) {
			setFile(selectedFile);
			const url = URL.createObjectURL(selectedFile);
			setPreview(url);
		}
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		setPending(true);
		// TODO: Implement actual upload and profile update logic
		const res = await apiFetch("/auth/complete-username", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ username }),
		});
		const data = await res.json();
		if (data.success) redirect("/home");
		setPending(false);
		setState(data);
	};

	return (
		<div className="min-h-screen bg-background flex items-center justify-center p-6 relative overflow-x-hidden selection:bg-app-accent/20">
			{state?.success && <SessionProvider user={state.user} />}
			<div className="bg-card rounded-2xl shadow-lg border border-border p-2 md:p-5 ">
				<div className="m-5">
					<div className="flex flex-col items-center  justify-center  m-7">
						<h2 className="text-3xl font-bold mb-2 italic tracking-tight leading-tight  ">
							One last thing...
						</h2>
						<p className="opacity-60 font-bold italic text-xs">
							Choose a username to represent you.
						</p>
					</div>

					<form
						className="space-y-5 w-full"
						onSubmit={handleSubmit}
						// className="space-y-6"
					>
						{state?.error && (
							<div className="p-3 bg-red-500/10 border border-red-500/20 rounded-md text-red-500 text-sm text-center">
								{state?.message}
							</div>
						)}
						{/* Avatar Upload */}
						{/* <div className="flex flex-col items-center justify-center space-y-4">
							<div className="relative group cursor-pointer">
								<div className="w-24 h-24 rounded-full border-2 border-dashed border-border flex items-center justify-center overflow-hidden bg-muted/50 transition-colors group-hover:border-primary/50 group-hover:bg-muted">
									{preview ? (
										<img
											src={preview}
											alt="Profile preview"
											className="w-full h-full object-cover"
										/>
									) : (
										<Camera className="w-8 h-8 text-muted-foreground group-hover:text-primary transition-colors" />
									)}
								</div>
								<input
									type="file"
									accept="image/*"
									className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
									onChange={handleFileChange}
								/>
							</div>
							<span className="text-sm font-medium text-muted-foreground">
								Upload a photo
							</span>
						</div>*/}

						<AuthInput
							label="What should we call you?"
							type="text"
							placeholder="@username"
							name="username"
							value={username}
							onChange={(e) => setUsername(e.target.value)}
							required
						/>

						{/* <div className="space-y-2">
							<label className="block text-sm font-medium text-foreground">
								Bio (Optional)
							</label>
							<textarea
								name="bio"
								placeholder="Tell us a little about yourself"
								value={bio}
								onChange={(e) => setBio(e.target.value)}
								className="w-full px-4 py-3 rounded-xl border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all duration-200 shadow-sm hover:border-primary/50 resize-none min-h-[100px]"
							/>
						</div>*/}

						<AuthButton type="submit" disabled={pending}>
							{pending ? <LoadingSpinner /> : "Complete Setup"}
						</AuthButton>
					</form>
					<div class="mt-8 text-center">
						<p class="text-xs italic opacity-40 px-4">
							By clicking complete, you agree to our editorial guidelines and
							publishing terms.
						</p>
					</div>
				</div>
			</div>
		</div>
	);
}
