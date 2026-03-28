import { RotateCcw } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { useHrmStore } from '@/stores/hrmStore'

export default function Settings() {
  const user = useAuthStore((s) => s.user)
  const resetToSeed = useHrmStore((s) => s.resetToSeed)

  return (
    <div className="space-y-6">
      <div>
        <div className="text-sm font-semibold text-zinc-900">Pengaturan</div>
        <div className="mt-1 text-sm text-zinc-500">Profil dan utilitas demo</div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
          <div className="text-sm font-semibold text-zinc-900">Profil</div>
          <div className="mt-4 space-y-3 text-sm">
            <div className="flex items-center justify-between gap-4">
              <div className="text-zinc-500">Nama</div>
              <div className="font-semibold text-zinc-900">{user?.name ?? '-'}</div>
            </div>
            <div className="flex items-center justify-between gap-4">
              <div className="text-zinc-500">Email</div>
              <div className="font-semibold text-zinc-900">{user?.email ?? '-'}</div>
            </div>
            <div className="flex items-center justify-between gap-4">
              <div className="text-zinc-500">Role</div>
              <div className="font-semibold text-zinc-900">{user?.role ?? '-'}</div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
          <div className="text-sm font-semibold text-zinc-900">Data Demo</div>
          <div className="mt-1 text-sm text-zinc-500">Reset data mock ke kondisi awal</div>
          <button
            type="button"
            onClick={resetToSeed}
            className="mt-4 inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-50"
          >
            <RotateCcw className="h-4 w-4" />
            Reset Data
          </button>
        </div>
      </div>
    </div>
  )
}

