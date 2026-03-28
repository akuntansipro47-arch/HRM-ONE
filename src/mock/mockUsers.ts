import type { AuthUser, Role } from '@/types/hrm'

export type MockCredential = {
  email: string
  password: string
  user: AuthUser
}

function makeId(prefix: string, n: number) {
  return `${prefix}_${n}`
}

function makeUser(n: number, role: Role, name: string, email: string, employeeId: string): AuthUser {
  return {
    id: makeId('user', n),
    email,
    name,
    role,
    employeeId,
  }
}

export const MOCK_CREDENTIALS: MockCredential[] = [
  {
    email: 'admin@hrm.local',
    password: 'admin123',
    user: makeUser(1, 'admin_hr', 'Admin HR', 'admin@hrm.local', 'emp_1'),
  },
  {
    email: 'manajemen@hrm.local',
    password: 'manajemen123',
    user: makeUser(2, 'manajemen', 'Manajemen', 'manajemen@hrm.local', 'emp_2'),
  },
  {
    email: 'employee@hrm.local',
    password: 'employee123',
    user: makeUser(3, 'karyawan', 'Karyawan Demo', 'employee@hrm.local', 'emp_3'),
  },
]
