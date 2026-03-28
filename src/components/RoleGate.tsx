import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import type { Role } from '@/types/hrm'
import { useAuthStore } from '@/stores/authStore'

export default function RoleGate({ roles, children }: { roles: Role[]; children: ReactNode }) {
  const hasRole = useAuthStore((s) => s.hasRole)
  if (!hasRole(roles)) return <Navigate to="/" replace />
  return <>{children}</>
}

