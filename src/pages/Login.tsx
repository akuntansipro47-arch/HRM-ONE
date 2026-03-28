import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Lock, Mail } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { MOCK_CREDENTIALS } from '@/mock/mockUsers'
import { roleLabel } from '@/lib/utils'

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const login = useAuthStore((s) => s.login)
  const user = useAuthStore((s) => s.user)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)

  const redirectTo = useMemo(() => {
    const from = (location.state as { from?: string } | null)?.from
    return from && typeof from === 'string' ? from : '/'
  }, [location.state])

  useEffect(() => {
    if (user) navigate('/', { replace: true })
  }, [navigate, user])

  return (
    <div className="min-h-screen bg-[#F7F8FA] px-4 py-10">
      <div className="mx-auto w-full max-w-[420px]">
        <div className="mb-6 text-center">
          <img src="/logo.svg" alt="HRM" className="mx-auto mb-3 h-12 w-12" />
          <div className="text-xl font-semibold text-zinc-900">HRM PWA</div>
          <div className="mt-1 text-sm text-zinc-500">Masuk untuk akses absensi, pengajuan, payroll</div>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault()
              setError(null)
              const res = login({ email, password })
              if (!res.ok) {
                setError('message' in res ? res.message : 'Gagal login.')
                return
              }
              navigate(redirectTo, { replace: true })
            }}
          >
            {error ? (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>
            ) : null}

            <label className="block">
              <div className="mb-1 text-xs font-medium text-zinc-600">Email</div>
              <div className="flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-3 py-2 focus-within:ring-2 focus-within:ring-blue-600/30">
                <Mail className="h-4 w-4 text-zinc-400" />
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-transparent text-sm text-zinc-900 outline-none"
                  placeholder="admin@hrm.local"
                  autoComplete="username"
                />
              </div>
            </label>

            <label className="block">
              <div className="mb-1 text-xs font-medium text-zinc-600">Password</div>
              <div className="flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-3 py-2 focus-within:ring-2 focus-within:ring-blue-600/30">
                <Lock className="h-4 w-4 text-zinc-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-transparent text-sm text-zinc-900 outline-none"
                  placeholder="••••••••"
                  autoComplete="current-password"
                />
              </div>
            </label>

            <button
              type="submit"
              className="w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Masuk
            </button>
          </form>

          <div className="mt-6">
            <div className="text-xs font-semibold text-zinc-700">Akun demo (tanpa backend)</div>
            <div className="mt-2 space-y-2">
              {MOCK_CREDENTIALS.map((c) => (
                <button
                  key={c.email}
                  type="button"
                  onClick={() => {
                    setEmail(c.email)
                    setPassword(c.password)
                  }}
                  className="flex w-full items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-left hover:bg-zinc-100"
                >
                  <div>
                    <div className="text-sm font-medium text-zinc-900">{c.user.name}</div>
                    <div className="text-xs text-zinc-500">{c.email}</div>
                  </div>
                  <div className="text-xs font-semibold text-zinc-700">Role: {roleLabel(c.user.role)}</div>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-4 text-center text-xs text-zinc-500">Versi lokal demo • Data disimpan di browser</div>
      </div>
    </div>
  )
}
