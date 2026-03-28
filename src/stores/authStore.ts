import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AuthUser, Role } from '@/types/hrm'
import { MOCK_CREDENTIALS } from '@/mock/mockUsers'

type LoginResult = { ok: true } | { ok: false; message: string }

type AuthState = {
  user: AuthUser | null
  login: (params: { email: string; password: string }) => LoginResult
  logout: () => void
  hasRole: (roles: Role[]) => boolean
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      login: ({ email, password }) => {
        const found = MOCK_CREDENTIALS.find(
          (c) => c.email.toLowerCase() === email.toLowerCase() && c.password === password,
        )
        if (!found) return { ok: false, message: 'Email atau password salah.' } as const
        set({ user: found.user })
        return { ok: true } as const
      },
      logout: () => set({ user: null }),
      hasRole: (roles) => {
        const u = get().user
        if (!u) return false
        return roles.includes(u.role)
      },
    }),
    {
      name: 'hrm-auth',
      partialize: (s) => ({ user: s.user }),
    },
  ),
)
