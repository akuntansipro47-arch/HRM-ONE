import { LogOut } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { roleLabel } from '@/lib/utils'

export default function TopBar() {
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)

  return (
    <header className="sticky top-0 z-10 border-b border-zinc-200 bg-white/80 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-[1200px] items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <img src="/logo.svg" alt="HRM" className="h-8 w-8" />
          <div className="leading-tight">
            <div className="text-sm font-semibold text-zinc-900">HRM PWA</div>
            <div className="text-xs text-zinc-500">Portal HR untuk absensi, pengajuan, payroll</div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-sm font-medium text-zinc-900">{user?.name ?? '-'}</div>
            <div className="text-xs text-zinc-500">Role: {user?.role ? roleLabel(user.role) : '-'}</div>
          </div>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
          >
            <LogOut className="h-4 w-4" />
            Keluar
          </button>
        </div>
      </div>
    </header>
  )
}
