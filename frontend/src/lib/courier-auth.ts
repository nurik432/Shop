import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface CourierUser {
  id: number;
  documentId: string;
  username: string;
}

interface CourierAuthState {
  jwt: string | null;
  user: CourierUser | null;
  login: (jwt: string, user: CourierUser) => void;
  logout: () => void;
  isAuthenticated: () => boolean;
}

export const useCourierAuth = create<CourierAuthState>()(
  persist(
    (set, get) => ({
      jwt: null,
      user: null,
      login: (jwt, user) => set({ jwt, user }),
      logout: () => set({ jwt: null, user: null }),
      isAuthenticated: () => !!get().jwt,
    }),
    {
      name: 'courier-auth',
    }
  )
);
