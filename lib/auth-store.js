import { create } from "zustand";

export const useAuthStore = create((set) => ({
  accessToken: null,
  user: null,
  hydrated: false,

  setSession: (data) =>
    set({
      accessToken: data.access_token,
      user: data.user,
      hydrated: true,
    }),
  

  clearSession: () =>
    set({
      accessToken: null,
      user: null,
      hydrated: true,
    }),
}));
