import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import type { Role } from '@/types/hrm'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function roleLabel(role: Role) {
  if (role === 'admin_hr') return 'Admin HR'
  if (role === 'manajemen') return 'Manajemen'
  return 'Karyawan'
}
