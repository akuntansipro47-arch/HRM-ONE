import { useMemo, useState } from 'react'
import { CheckCircle2, XCircle } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { useHrmStore } from '@/stores/hrmStore'

export default function Approvals() {
  const user = useAuthStore((s) => s.user)
  const employees = useHrmStore((s) => s.employees)
  const requests = useHrmStore((s) => s.requests)
  const approveRequest = useHrmStore((s) => s.approveRequest)
  const rejectRequest = useHrmStore((s) => s.rejectRequest)

  const pending = useMemo(
    () => requests.filter((r) => r.status === 'pending').slice().sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)),
    [requests],
  )

  const [selectedId, setSelectedId] = useState<string | null>(pending[0]?.id ?? null)
  const [note, setNote] = useState('')
  const selected = pending.find((r) => r.id === selectedId) ?? null
  const selectedEmployee = selected ? employees.find((e) => e.id === selected.employeeId) ?? null : null

  return (
    <div className="space-y-6">
      <div>
        <div className="text-sm font-semibold text-zinc-900">Approval</div>
        <div className="mt-1 text-sm text-zinc-500">Proses persetujuan pengajuan tim</div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-zinc-200 bg-white shadow-sm lg:col-span-1">
          <div className="border-b border-zinc-200 px-5 py-4">
            <div className="text-sm font-semibold text-zinc-900">Inbox (Pending)</div>
            <div className="mt-1 text-xs text-zinc-500">Klik item untuk melihat detail</div>
          </div>
          <div className="max-h-[520px] overflow-auto p-3">
            <div className="space-y-2">
              {pending.map((r) => {
                const emp = employees.find((e) => e.id === r.employeeId)
                const active = r.id === selectedId
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setSelectedId(r.id)}
                    className={
                      [
                        'w-full rounded-xl border px-3 py-3 text-left transition',
                        active ? 'border-blue-600 bg-blue-50' : 'border-zinc-200 bg-white hover:bg-zinc-50',
                      ].join(' ')
                    }
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="text-sm font-semibold text-zinc-900">{r.type.toUpperCase()}</div>
                      <div className="text-xs font-semibold text-zinc-700">{r.status}</div>
                    </div>
                    <div className="mt-1 text-xs text-zinc-500">{emp?.fullName ?? '—'} • {r.startDate} → {r.endDate}</div>
                  </button>
                )
              })}
              {pending.length === 0 ? <div className="px-2 py-6 text-sm text-zinc-500">Tidak ada pengajuan pending.</div> : null}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm lg:col-span-2">
          {!selected ? (
            <div className="text-sm text-zinc-500">Pilih pengajuan untuk melihat detail.</div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-sm font-semibold text-zinc-900">Detail Pengajuan</div>
                  <div className="mt-1 text-sm text-zinc-500">Pemohon: {selectedEmployee?.fullName ?? '—'} ({selectedEmployee?.department ?? '-'})</div>
                </div>
                <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-700">
                  Diproses oleh: <span className="font-semibold">{user?.name ?? '-'}</span>
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                <div className="rounded-xl border border-zinc-200 bg-white p-4">
                  <div className="text-xs font-semibold text-zinc-600">Jenis</div>
                  <div className="mt-1 text-sm font-semibold text-zinc-900">{selected.type.toUpperCase()}{selected.jenisCuti ? ` • ${selected.jenisCuti}` : ''}</div>
                </div>
                <div className="rounded-xl border border-zinc-200 bg-white p-4">
                  <div className="text-xs font-semibold text-zinc-600">Periode</div>
                  <div className="mt-1 text-sm font-semibold text-zinc-900">{selected.startDate} → {selected.endDate}</div>
                </div>
                <div className="rounded-xl border border-zinc-200 bg-white p-4">
                  <div className="text-xs font-semibold text-zinc-600">Total Hari / Jam</div>
                  <div className="mt-1 text-sm font-semibold text-zinc-900">{selected.totalHari ?? '-'}</div>
                </div>
                <div className="rounded-xl border border-zinc-200 bg-white p-4">
                  <div className="text-xs font-semibold text-zinc-600">Keterangan</div>
                  <div className="mt-1 text-sm text-zinc-800">{selected.keterangan ?? '-'}</div>
                </div>
              </div>

              <label className="block">
                <div className="mb-1 text-xs font-semibold text-zinc-600">Catatan</div>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="h-24 w-full resize-none rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                  placeholder="Tambahkan catatan keputusan"
                />
              </label>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    approveRequest({ requestId: selected.id, approverName: user?.name ?? 'Approver', note: note || undefined })
                    setNote('')
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Approve
                </button>
                <button
                  type="button"
                  onClick={() => {
                    rejectRequest({ requestId: selected.id, approverName: user?.name ?? 'Approver', note: note || undefined })
                    setNote('')
                  }}
                  className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-100"
                >
                  <XCircle className="h-4 w-4" />
                  Reject
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
