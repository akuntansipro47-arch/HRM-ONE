import type { ReactNode } from 'react'

export default function StatCard({ title, value, hint, icon }: { title: string; value: ReactNode; hint?: string; icon?: ReactNode }) {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-xs font-medium text-zinc-500">{title}</div>
          <div className="mt-1 text-lg font-semibold text-zinc-900">{value}</div>
          {hint ? <div className="mt-1 text-xs text-zinc-500">{hint}</div> : null}
        </div>
        {icon ? <div className="mt-0.5 text-zinc-400">{icon}</div> : null}
      </div>
    </div>
  )
}

