import { useMemo, useState } from 'react'
import { FileText } from 'lucide-react'

type MasterTab = 'departments' | 'positions' | 'shifts'

const seed = {
  departments: [
    { code: 'HR', name: 'HR' },
    { code: 'OPS', name: 'Operasional' },
  ],
  positions: [
    { code: 'MGR', name: 'Manager' },
    { code: 'SPV', name: 'Supervisor' },
    { code: 'STF', name: 'Staff' },
  ],
  shifts: [
    { name: 'Office', start: '08:00', end: '17:00', grace: 10 },
  ],
}

export default function Master() {
  const [tab, setTab] = useState<MasterTab>('departments')
  const title = useMemo(() => {
    if (tab === 'departments') return 'Departemen'
    if (tab === 'positions') return 'Jabatan'
    return 'Shift'
  }, [tab])

  return (
    <div className="space-y-6">
      <div>
        <div className="text-sm font-semibold text-zinc-900">Master Data</div>
        <div className="mt-1 text-sm text-zinc-500">Contoh tampilan master (mock)</div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setTab('departments')}
          className={
            [
              'rounded-xl border px-3 py-2 text-sm font-semibold',
              tab === 'departments' ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50',
            ].join(' ')
          }
        >
          Departemen
        </button>
        <button
          type="button"
          onClick={() => setTab('positions')}
          className={
            [
              'rounded-xl border px-3 py-2 text-sm font-semibold',
              tab === 'positions' ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50',
            ].join(' ')
          }
        >
          Jabatan
        </button>
        <button
          type="button"
          onClick={() => setTab('shifts')}
          className={
            [
              'rounded-xl border px-3 py-2 text-sm font-semibold',
              tab === 'shifts' ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50',
            ].join(' ')
          }
        >
          Shift
        </button>
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="text-sm font-semibold text-zinc-900">{title}</div>
            <div className="mt-1 text-sm text-zinc-500">Data contoh untuk UI</div>
          </div>
          <FileText className="h-5 w-5 text-zinc-400" />
        </div>

        {tab === 'departments' ? (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead className="bg-zinc-50 text-xs font-semibold text-zinc-600">
                <tr>
                  <th className="px-4 py-3">Kode</th>
                  <th className="px-4 py-3">Nama</th>
                </tr>
              </thead>
              <tbody>
                {seed.departments.map((d) => (
                  <tr key={d.code} className="border-t border-zinc-100">
                    <td className="px-4 py-3 font-medium text-zinc-900">{d.code}</td>
                    <td className="px-4 py-3 text-zinc-700">{d.name}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}

        {tab === 'positions' ? (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead className="bg-zinc-50 text-xs font-semibold text-zinc-600">
                <tr>
                  <th className="px-4 py-3">Kode</th>
                  <th className="px-4 py-3">Nama</th>
                </tr>
              </thead>
              <tbody>
                {seed.positions.map((d) => (
                  <tr key={d.code} className="border-t border-zinc-100">
                    <td className="px-4 py-3 font-medium text-zinc-900">{d.code}</td>
                    <td className="px-4 py-3 text-zinc-700">{d.name}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}

        {tab === 'shifts' ? (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-zinc-50 text-xs font-semibold text-zinc-600">
                <tr>
                  <th className="px-4 py-3">Nama</th>
                  <th className="px-4 py-3">Mulai</th>
                  <th className="px-4 py-3">Selesai</th>
                  <th className="px-4 py-3">Toleransi (menit)</th>
                </tr>
              </thead>
              <tbody>
                {seed.shifts.map((s) => (
                  <tr key={s.name} className="border-t border-zinc-100">
                    <td className="px-4 py-3 font-medium text-zinc-900">{s.name}</td>
                    <td className="px-4 py-3 text-zinc-700">{s.start}</td>
                    <td className="px-4 py-3 text-zinc-700">{s.end}</td>
                    <td className="px-4 py-3 text-zinc-700">{s.grace}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>
    </div>
  )
}

