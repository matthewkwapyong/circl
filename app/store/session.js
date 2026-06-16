import { create } from "zustand";

export const useSessionStore = create((set) => ({
	user: null,
	hydrated: false,
	setUser: (user) =>
		set({
			user: user,
		}),
	clearUser: () => set({ user: null }),
}));
