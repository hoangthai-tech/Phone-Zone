import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useAuthStore = create(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      user: null,
      isAuthenticated: false,

      setAuth: (data) => set({
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
        user: { id: data.userId, name: data.fullName, role: data.role },
        isAuthenticated: true
      }),

      setTokens: (accessToken, refreshToken) => set({ accessToken, refreshToken }),

      logout: () => set({ accessToken: null, refreshToken: null, user: null, isAuthenticated: false })
    }),
    {
      name: 'phonezone-auth',
      partialState: (state) => ({ refreshToken: state.refreshToken, user: state.user, isAuthenticated: state.isAuthenticated })
    }
  )
)
