import { useMemo, useState } from 'react'
import { Plus } from 'lucide-react'

type KpiRow = {
  id: string
  employeeName: string
  period: string
  target: string
  realization: string
  score: number
  note?: string
  status: 'memenuhi' | 'tidak_memenuhi'
  evaluatedAt: string
  reviewer: string
}

function newId(prefix: string) {
  return `${prefix}_${Math.random().toString(16).slice(2)}_${Date.now().toString(16)}`
}

export default function Kpi() {
  const [rows, setRows] = useState<KpiRow[]>([
    {
      id: 'kpi_1',
      employeeName: 'Karyawan Demo',
      period: '2026-Q1',
      target: 'Kehadiran 95%, selesai tugas tepat waktu',
      realization: 'Kehadiran 96%, selesai tugas 92%',
      score: 88,
      status: 'memenuhi',
      evaluatedAt: new Date().toISOString(),
      reviewer: 'Manajemen',
      note: 'Pertahankan konsistensi',
    },
  ])

  const [employeeName, setEmployeeName] = useState('')
  const [period, setPeriod] = useState('')
  const [target, setTarget] = useState('')
  const [realization, setRealization] = useState('')
  const [score, setScore] = useState('')
  const [reviewer, setReviewer] = useState('')
  const [note, setNote] = useState('')

  const ordered = useMemo(() => rows.slice().sort((a, b) => (a.evaluatedAt < b.evaluatedAt ? 1 : -1)), [rows])

  return (
    <div className="space-y-6">
      <div>
        <div className="text-sm font-semibold text-zinc-900">Evaluasi & KPI</div>
        <div className="mt-1 text-sm text-zinc-500">Input target, penilaian berkala, dan grafik performa sederhana (lokal)</div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm lg:col-span-1">
          <div className="flex items-center justify-between gap-3">
            <div className="text-sm font-semibold text-zinc-900">Tambah Penilaian</div>
            <Plus className="h-4 w-4 text-zinc-400" />
          </div>

          <form
            className="mt-4 space-y-3"
            onSubmit={(e) => {
              e.preventDefault()
              const n = employeeName.trim()
              const p = period.trim()
              const t = target.trim()
              const r = realization.trim()
              const rv = reviewer.trim()
              const s = score ? Number(score) : NaN
              if (!n || !p || !t || !r || !rv || Number.isNaN(s)) return
              setRows((x) => [
                {
                  id: newId('kpi'),
                  employeeName: n,
                  period: p,
                  target: t,
                  realization: r,
                  score: s,
                  status: s >= 75 ? 'memenuhi' : 'tidak_memenuhi',
                  evaluatedAt: new Date().toISOString(),
                  reviewer: rv,
                  note: note.trim() || undefined,
                },
                ...x,
              ])
              setEmployeeName('')
              setPeriod('')
              setTarget('')
              setRealization('')
              setScore('')
              setReviewer('')
              setNote('')
            }}
          >
            <label className="block">
              <div className="mb-1 text-xs font-medium text-zinc-600">Nama Karyawan</div>
              <input
                value={employeeName}
                onChange={(e) => setEmployeeName(e.target.value)}
                className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
              />
            </label>
            <label className="block">
              <div className="mb-1 text-xs font-medium text-zinc-600">Periode Penilaian</div>
              <input
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                placeholder="2026-Q1"
              />
            </label>
            <label className="block">
              <div className="mb-1 text-xs font-medium text-zinc-600">Target Kinerja</div>
              <textarea
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                className="h-20 w-full resize-none rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
              />
            </label>
            <label className="block">
              <div className="mb-1 text-xs font-medium text-zinc-600">Realisasi</div>
              <textarea
                value={realization}
                onChange={(e) => setRealization(e.target.value)}
                className="h-20 w-full resize-none rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
              />
            </label>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-1">
              <label className="block">
                <div className="mb-1 text-xs font-medium text-zinc-600">Nilai KPI</div>
                <input
                  value={score}
                  onChange={(e) => setScore(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                  placeholder="0 - 100"
                />
              </label>
              <label className="block">
                <div className="mb-1 text-xs font-medium text-zinc-600">Reviewer / Atasan</div>
                <input
                  value={reviewer}
                  onChange={(e) => setReviewer(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                />
              </label>
            </div>
            <label className="block">
              <div className="mb-1 text-xs font-medium text-zinc-600">Catatan Evaluator</div>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="h-20 w-full resize-none rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
              />
            </label>
            <button type="submit" className="w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
              Simpan
            </button>
          </form>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white shadow-sm lg:col-span-2">
          <div className="border-b border-zinc-200 px-5 py-4">
            <div className="text-sm font-semibold text-zinc-900">Daftar Penilaian</div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-left text-sm">
              <thead className="bg-zinc-50 text-xs font-semibold text-zinc-600">
                <tr>
                  <th className="px-5 py-3">Nama</th>
                  <th className="px-5 py-3">Periode</th>
                  <th className="px-5 py-3">Nilai KPI</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Reviewer</th>
                  <th className="px-5 py-3">Tanggal Evaluasi</th>
                </tr>
              </thead>
              <tbody>
                {ordered.map((r) => (
                  <tr key={r.id} className="border-t border-zinc-100">
                    <td className="px-5 py-3 font-medium text-zinc-900">{r.employeeName}</td>
                    <td className="px-5 py-3 text-zinc-700">{r.period}</td>
                    <td className="px-5 py-3 text-zinc-700">{r.score}</td>
                    <td className="px-5 py-3">
                      <span
                        className={
                          r.status === 'memenuhi'
                            ? 'rounded-full bg-green-600 px-2 py-1 text-xs font-semibold text-white'
                            : 'rounded-full bg-red-600 px-2 py-1 text-xs font-semibold text-white'
                        }
                      >
                        {r.status === 'memenuhi' ? 'Memenuhi' : 'Tidak Memenuhi'}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-zinc-700">{r.reviewer}</td>
                    <td className="px-5 py-3 text-zinc-700">{new Date(r.evaluatedAt).toLocaleDateString('id-ID')}</td>
                  </tr>
                ))}
                {ordered.length === 0 ? (
                  <tr>
                    <td className="px-5 py-6 text-sm text-zinc-500" colSpan={6}>
                      Belum ada penilaian.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>

          <div className="border-t border-zinc-200 px-5 py-4">
            <div className="text-sm font-semibold text-zinc-900">Grafik Performa</div>
            <div className="mt-3 flex items-end gap-2">
              {ordered.slice(0, 8).reverse().map((r) => (
                <div key={r.id} className="w-10">
                  <div className="rounded-t-lg bg-blue-600" style={{ height: `${Math.max(4, Math.min(100, r.score))}px` }} />
                  <div className="mt-1 text-center text-[10px] font-semibold text-zinc-600">{r.score}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

