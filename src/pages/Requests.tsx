import { useMemo, useState } from 'react'
import { Paperclip, Plus } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { useHrmStore } from '@/stores/hrmStore'
import type { JenisCuti, RequestType } from '@/types/hrm'

function labelType(t: RequestType) {
  if (t === 'cuti') return 'Cuti'
  if (t === 'izin') return 'Izin'
  return 'Lembur'
}

export default function Requests() {
  const user = useAuthStore((s) => s.user)
  const requests = useHrmStore((s) => s.requests)
  const approvals = useHrmStore((s) => s.approvals)
  const createRequest = useHrmStore((s) => s.createRequest)
  const cancelRequest = useHrmStore((s) => s.cancelRequest)

  const employeeId = user?.employeeId ?? ''
  const myRequests = useMemo(
    () => requests.filter((r) => r.employeeId === employeeId).slice().sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)),
    [employeeId, requests],
  )

  const [type, setType] = useState<RequestType>('cuti')
  const [jenisCuti, setJenisCuti] = useState<JenisCuti>('tahunan')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [totalHari, setTotalHari] = useState('')
  const [keterangan, setKeterangan] = useState('')
  const [attachmentName, setAttachmentName] = useState<string | undefined>(undefined)
  const [error, setError] = useState<string | null>(null)

  return (
    <div className="space-y-6">
      <div>
        <div className="text-sm font-semibold text-zinc-900">Cuti & Izin</div>
        <div className="mt-1 text-sm text-zinc-500">Ajukan cuti/izin/lembur dan pantau status persetujuan</div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm lg:col-span-1">
          <div className="flex items-center justify-between gap-3">
            <div className="text-sm font-semibold text-zinc-900">Buat Pengajuan</div>
            <Plus className="h-4 w-4 text-zinc-400" />
          </div>

          <form
            className="mt-4 space-y-3"
            onSubmit={(e) => {
              e.preventDefault()
              setError(null)
              if (!startDate || !endDate) {
                setError('Tanggal mulai dan selesai wajib diisi.')
                return
              }
              createRequest({
                employeeId,
                type,
                jenisCuti: type === 'cuti' ? jenisCuti : undefined,
                startDate,
                endDate,
                totalHari: totalHari ? Number(totalHari) : undefined,
                keterangan: keterangan || undefined,
                attachmentName,
              })
              setStartDate('')
              setEndDate('')
              setTotalHari('')
              setKeterangan('')
              setAttachmentName(undefined)
            }}
          >
            {error ? (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>
            ) : null}

            <label className="block">
              <div className="mb-1 text-xs font-medium text-zinc-600">Jenis</div>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as RequestType)}
                className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
              >
                <option value="cuti">Cuti</option>
                <option value="izin">Izin</option>
                <option value="lembur">Lembur</option>
              </select>
            </label>

            {type === 'cuti' ? (
              <label className="block">
                <div className="mb-1 text-xs font-medium text-zinc-600">Jenis Cuti</div>
                <select
                  value={jenisCuti}
                  onChange={(e) => setJenisCuti(e.target.value as JenisCuti)}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                >
                  <option value="tahunan">Tahunan</option>
                  <option value="sakit">Sakit</option>
                  <option value="khusus">Khusus</option>
                  <option value="melahirkan">Melahirkan</option>
                </select>
              </label>
            ) : null}

            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-1">
              <label className="block">
                <div className="mb-1 text-xs font-medium text-zinc-600">Tanggal mulai</div>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                />
              </label>
              <label className="block">
                <div className="mb-1 text-xs font-medium text-zinc-600">Tanggal selesai</div>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                />
              </label>
            </div>

            <label className="block">
              <div className="mb-1 text-xs font-medium text-zinc-600">Total Hari / Jam</div>
              <input
                value={totalHari}
                onChange={(e) => setTotalHari(e.target.value)}
                className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                placeholder="2"
              />
            </label>

            <label className="block">
              <div className="mb-1 text-xs font-medium text-zinc-600">Keterangan</div>
              <textarea
                value={keterangan}
                onChange={(e) => setKeterangan(e.target.value)}
                className="h-24 w-full resize-none rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                placeholder="Masukkan alasan pengajuan"
              />
            </label>

            <label className="block">
              <div className="mb-1 text-xs font-medium text-zinc-600">Lampiran (mock)</div>
              <div className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white px-3 py-2">
                <div className="flex items-center gap-2">
                  <Paperclip className="h-4 w-4 text-zinc-400" />
                  <div className="text-sm text-zinc-700">{attachmentName ?? 'Tidak ada file'}</div>
                </div>
                <input
                  type="file"
                  className="text-xs text-zinc-600"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    setAttachmentName(file?.name)
                  }}
                />
              </div>
            </label>

            <button type="submit" className="w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
              Submit
            </button>
          </form>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white shadow-sm lg:col-span-2">
          <div className="border-b border-zinc-200 px-5 py-4">
            <div className="text-sm font-semibold text-zinc-900">Riwayat Pengajuan</div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="bg-zinc-50 text-xs font-semibold text-zinc-600">
                <tr>
                  <th className="px-5 py-3">Jenis</th>
                  <th className="px-5 py-3">Periode</th>
                  <th className="px-5 py-3">Total</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Keputusan</th>
                  <th className="px-5 py-3">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {myRequests.map((r) => {
                  const actions = approvals.filter((a) => a.requestId === r.id).slice().sort((a, b) => (a.actedAt < b.actedAt ? 1 : -1))
                  const last = actions[0]
                  return (
                    <tr key={r.id} className="border-t border-zinc-100">
                      <td className="px-5 py-3 font-medium text-zinc-900">{labelType(r.type)}</td>
                      <td className="px-5 py-3 text-zinc-700">{r.startDate} → {r.endDate}</td>
                      <td className="px-5 py-3 text-zinc-700">{r.totalHari ?? '-'}</td>
                      <td className="px-5 py-3">
                        <span className="rounded-full border border-zinc-200 bg-white px-2 py-1 text-xs font-semibold text-zinc-700">{r.status}</span>
                      </td>
                      <td className="px-5 py-3 text-zinc-700">{last ? `${last.action} • ${last.approverName}` : '-'}</td>
                      <td className="px-5 py-3">
                        <button
                          type="button"
                          onClick={() => cancelRequest(r.id, employeeId)}
                          disabled={r.status !== 'pending' && r.status !== 'draft'}
                          className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          Batalkan
                        </button>
                      </td>
                    </tr>
                  )
                })}
                {myRequests.length === 0 ? (
                  <tr>
                    <td className="px-5 py-6 text-sm text-zinc-500" colSpan={6}>
                      Belum ada pengajuan.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
