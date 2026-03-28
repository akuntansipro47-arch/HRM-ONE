import { useMemo, useState } from 'react'
import { Download } from 'lucide-react'
import { useHrmStore } from '@/stores/hrmStore'

function toCsv(rows: Record<string, string | number | null | undefined>[]) {
  const headers = Array.from(
    rows.reduce((s, r) => {
      Object.keys(r).forEach((k) => s.add(k))
      return s
    }, new Set<string>()),
  )
  const esc = (v: unknown) => {
    const s = String(v ?? '')
    if (/[\n",]/.test(s)) return `"${s.split('"').join('""')}"`
    return s
  }
  const lines = [headers.join(','), ...rows.map((r) => headers.map((h) => esc(r[h])).join(','))]
  return lines.join('\n')
}

function downloadText(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export default function Reports() {
  const employees = useHrmStore((s) => s.employees)
  const attendanceLogs = useHrmStore((s) => s.attendanceLogs)
  const requests = useHrmStore((s) => s.requests)
  const payrollRuns = useHrmStore((s) => s.payrollRuns)
  const payrollPeriods = useHrmStore((s) => s.payrollPeriods)

  const [periode, setPeriode] = useState<'bulan_ini' | 'tahun_ini'>('bulan_ini')
  const [departemen, setDepartemen] = useState<string>('')
  const [statusKaryawan, setStatusKaryawan] = useState<'all' | 'aktif' | 'nonaktif'>('all')
  const [jenis, setJenis] = useState<'absensi' | 'payroll' | 'cuti'>('absensi')
  const [format, setFormat] = useState<'excel' | 'pdf'>('excel')

  const deptOptions = useMemo(() => Array.from(new Set(employees.map((e) => e.department))).sort(), [employees])

  const filteredEmployees = useMemo(() => {
    return employees.filter((e) => {
      if (departemen && e.department !== departemen) return false
      if (statusKaryawan !== 'all' && e.statusAktif !== statusKaryawan) return false
      return true
    })
  }, [departemen, employees, statusKaryawan])

  const summary = useMemo(() => {
    const totalAktif = employees.filter((e) => e.statusAktif === 'aktif').length
    const pendingRequests = requests.filter((r) => r.status === 'pending').length
    const lastPeriod = payrollPeriods.slice().sort((a, b) => (a.periodCode < b.periodCode ? 1 : -1))[0]
    const periodRuns = lastPeriod ? payrollRuns.filter((r) => r.periodId === lastPeriod.id) : []
    const totalPayroll = periodRuns.reduce((sum, r) => sum + r.netAmount, 0)
    const hadir = attendanceLogs.filter((l) => l.status === 'hadir').length
    return { totalAktif, pendingRequests, totalPayroll, hadir }
  }, [attendanceLogs, employees, payrollPeriods, payrollRuns, requests])

  const tableRows = useMemo(() => {
    const employeeById = new Map(employees.map((e) => [e.id, e]))
    if (jenis === 'absensi') {
      return attendanceLogs
        .map((a) => {
          const emp = employeeById.get(a.employeeId)
          if (!emp) return null
          if (!filteredEmployees.some((x) => x.id === emp.id)) return null
          return {
            nama: emp.fullName,
            departemen: emp.department,
            tanggal: a.workDate,
            jam_masuk: a.checkInAt ? new Date(a.checkInAt).toLocaleTimeString('id-ID') : '',
            jam_pulang: a.checkOutAt ? new Date(a.checkOutAt).toLocaleTimeString('id-ID') : '',
            status: a.status,
            sumber: a.source,
          }
        })
        .filter(Boolean)
    }
    if (jenis === 'cuti') {
      return requests
        .filter((r) => r.type === 'cuti' || r.type === 'izin')
        .map((r) => {
          const emp = employeeById.get(r.employeeId)
          if (!emp) return null
          if (!filteredEmployees.some((x) => x.id === emp.id)) return null
          return {
            nama: emp.fullName,
            departemen: emp.department,
            jenis: r.type,
            tanggal_mulai: r.startDate,
            tanggal_selesai: r.endDate,
            total: r.totalHari ?? '',
            status: r.status,
          }
        })
        .filter(Boolean)
    }
    const periodsById = new Map(payrollPeriods.map((p) => [p.id, p]))
    return payrollRuns
      .map((r) => {
        const emp = employeeById.get(r.employeeId)
        if (!emp) return null
        if (!filteredEmployees.some((x) => x.id === emp.id)) return null
        const per = periodsById.get(r.periodId)
        return {
          nama: emp.fullName,
          departemen: emp.department,
          periode: per?.periodCode ?? r.periodId,
          gross: r.grossAmount,
          potongan: r.deductionAmount,
          net: r.netAmount,
          status: r.status,
        }
      })
      .filter(Boolean)
  }, [attendanceLogs, employees, filteredEmployees, jenis, payrollPeriods, payrollRuns, requests])

  return (
    <div className="space-y-6">
      <div>
        <div className="text-sm font-semibold text-zinc-900">Laporan & Analitik</div>
        <div className="mt-1 text-sm text-zinc-500">Ringkasan metrik dan export laporan (lokal)</div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-semibold text-zinc-600">Karyawan Aktif</div>
          <div className="mt-1 text-2xl font-semibold text-zinc-900">{summary.totalAktif}</div>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-semibold text-zinc-600">Pengajuan Pending</div>
          <div className="mt-1 text-2xl font-semibold text-zinc-900">{summary.pendingRequests}</div>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-semibold text-zinc-600">Total Payroll (Periode terakhir)</div>
          <div className="mt-1 text-2xl font-semibold text-zinc-900">{summary.totalPayroll.toLocaleString('id-ID')}</div>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-semibold text-zinc-600">Log Hadir (Sample)</div>
          <div className="mt-1 text-2xl font-semibold text-zinc-900">{summary.hadir}</div>
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
        <div className="grid gap-3 md:grid-cols-5">
          <label className="block">
            <div className="mb-1 text-xs font-medium text-zinc-600">Periode</div>
            <select
              value={periode}
              onChange={(e) => setPeriode(e.target.value as typeof periode)}
              className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
            >
              <option value="bulan_ini">Bulan ini</option>
              <option value="tahun_ini">Tahun ini</option>
            </select>
          </label>
          <label className="block">
            <div className="mb-1 text-xs font-medium text-zinc-600">Departemen</div>
            <select
              value={departemen}
              onChange={(e) => setDepartemen(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
            >
              <option value="">Semua</option>
              {deptOptions.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <div className="mb-1 text-xs font-medium text-zinc-600">Status Karyawan</div>
            <select
              value={statusKaryawan}
              onChange={(e) => setStatusKaryawan(e.target.value as typeof statusKaryawan)}
              className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
            >
              <option value="all">Semua</option>
              <option value="aktif">Aktif</option>
              <option value="nonaktif">Nonaktif</option>
            </select>
          </label>
          <label className="block">
            <div className="mb-1 text-xs font-medium text-zinc-600">Jenis Laporan</div>
            <select
              value={jenis}
              onChange={(e) => setJenis(e.target.value as typeof jenis)}
              className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
            >
              <option value="absensi">Absensi</option>
              <option value="cuti">Cuti</option>
              <option value="payroll">Payroll</option>
            </select>
          </label>
          <label className="block">
            <div className="mb-1 text-xs font-medium text-zinc-600">Format Export</div>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value as typeof format)}
              className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
            >
              <option value="excel">Excel (CSV)</option>
              <option value="pdf">PDF (Print)</option>
            </select>
          </label>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3">
          <div className="text-sm font-semibold text-zinc-900">Output</div>
          <button
            type="button"
            onClick={() => {
              if (format === 'excel') {
                const csv = toCsv(tableRows as Record<string, string | number | null | undefined>[]) 
                downloadText(`laporan-${jenis}.csv`, csv, 'text/csv;charset=utf-8')
                return
              }
              window.print()
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <Download className="h-4 w-4" />
            Export
          </button>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[980px] text-left text-sm">
            <thead className="bg-zinc-50 text-xs font-semibold text-zinc-600">
              <tr>
                {Object.keys((tableRows[0] ?? {}) as Record<string, unknown>).map((h) => (
                  <th key={h} className="px-5 py-3">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tableRows.map((r, idx) => (
                <tr key={idx} className="border-t border-zinc-100">
                  {Object.keys((tableRows[0] ?? {}) as Record<string, unknown>).map((h) => (
                    <td key={h} className="px-5 py-3 text-zinc-700">
                      {String((r as Record<string, unknown>)[h] ?? '')}
                    </td>
                  ))}
                </tr>
              ))}
              {tableRows.length === 0 ? (
                <tr>
                  <td className="px-5 py-6 text-sm text-zinc-500" colSpan={6}>
                    Tidak ada data.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>

        <div className="mt-3 text-xs text-zinc-500">Periode filter ({periode}) saat ini bersifat demo untuk versi lokal.</div>
      </div>
    </div>
  )
}
