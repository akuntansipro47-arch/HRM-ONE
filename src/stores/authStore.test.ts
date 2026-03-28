import { describe, expect, it, beforeEach } from 'vitest'
import { useAuthStore } from '@/stores/authStore'

describe('authStore', () => {
  beforeEach(() => {
    useAuthStore.setState({ user: null })
  })

  it('menolak login saat kredensial salah', () => {
    const res = useAuthStore.getState().login({ email: 'x@hrm.local', password: 'nope' })
    expect(res.ok).toBe(false)
    if (!res.ok) expect('message' in res ? res.message : '').toBeTruthy()
  })

  it('menerima login admin dan hasRole bekerja', () => {
    const res = useAuthStore.getState().login({ email: 'admin@hrm.local', password: 'admin123' })
    expect(res.ok).toBe(true)
    const s = useAuthStore.getState()
    expect(s.user?.role).toBe('admin_hr')
    expect(s.hasRole(['admin_hr'])).toBe(true)
    expect(s.hasRole(['manajemen'])).toBe(false)
  })
})
