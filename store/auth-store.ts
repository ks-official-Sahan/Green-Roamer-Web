import { create } from "zustand"
import { persist } from "zustand/middleware"

type UserRole = "admin" | "developer" | "user"

interface User {
  id: string
  username: string
  role: UserRole
  email?: string
}

interface AuthState {
  isAuthenticated: boolean
  user: User | null
  // Flat copies of user fields; admin components read these directly.
  username: string | null
  userRole: UserRole | null
  login: (username: string, role: UserRole) => string // Returns redirect path
  logout: () => void
  canAccessAdmin: () => boolean
  canAccessDeveloper: () => boolean
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      isAuthenticated: false,
      user: null,
      username: null,
      userRole: null,

      login: (username: string, role: UserRole) => {
        const user: User = {
          id: `user_${Date.now()}`,
          username,
          role,
          email: `${username}@greenroamer.com`,
        }

        set({ isAuthenticated: true, user, username, userRole: role })

        // Return appropriate redirect path based on role
        if (role === "developer") {
          return "/admin/developer"
        } else if (role === "admin") {
          return "/admin"
        }
        return "/"
      },

      logout: () => {
        set({ isAuthenticated: false, user: null, username: null, userRole: null })
      },

      canAccessAdmin: () => {
        const { user } = get()
        return user?.role === "admin" || user?.role === "developer"
      },

      canAccessDeveloper: () => {
        const { user } = get()
        return user?.role === "developer"
      },
    }),
    {
      name: "auth-storage",
      // Derive the flat fields from user, so sessions saved before they existed still work.
      merge: (persisted: any, current) => ({
        ...current,
        ...persisted,
        username: persisted?.user?.username ?? null,
        userRole: persisted?.user?.role ?? null,
      }),
    },
  ),
)
