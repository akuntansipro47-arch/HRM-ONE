import { useMemo, useState } from 'react'
import { BarChart3, FileDown, Plus, Save } from 'lucide-react'
import { useHrmStore } from '@/stores/hrmStore'
import type { PayrollComponent, PayrollPaymentMethod, PayrollPaymentStatus } from '@/types/hrm'

function compId(periodId: string, employeeId: string) {
  return `comp_${periodId}_${employeeId}`
}

function n(v: string) {
  const x = Number(v)
  if (!Number.isFinite(x)) return 0
  return x
}

export default function Payroll() {
  const periods = useHrmStore((s) => s.payrollPeriods)
  const runs = useHrmStore((s) => s.payrollRuns)
  const employees = useHrmStore((s) => s.employees)
  const payrollComponents = useHrmStore((s) => s.payrollComponents)
  const upsertPayrollComponent = useHrmStore((s) => s.upsertPayrollComponent)
  const runPayrollForPeriod = useHrmStore((s) => s.runPayrollForPeriod)
  const publishPayslip = useHrmStore((s) => s.publishPayslip)

  const [periodId, setPeriodId] = useState(periods[0]?.id ?? '')
  const [tab, setTab] = useState<'komponen' | 'proses'>('komponen')
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string | null>(employees[0]?.id ?? null)
  const [form, setForm] = useState<PayrollComponent | null>(null)

  const period = periods.find((p) => p.id === periodId) ?? null
  const rows = useMemo(() => runs.filter((r) => r.periodId === periodId), [runs, periodId])

  const selectedEmployee = employees.find((e) => e.id === selectedEmployeeId) ?? null
  const existingComponent = useMemo(() => {
    if (!selectedEmployeeId) return null
    const id = compId(periodId, selectedEmployeeId)
    return payrollComponents.find((c) => c.id === id) ?? null
  }, [payrollComponents, periodId, selectedEmployeeId])

  const componentForm = form ??
    (selectedEmployeeId
      ? existingComponent ??
        {
          id: compId(periodId, selectedEmployeeId),
          employeeId: selectedEmployeeId,
          periodId,
          gajiPokok: 0,
          tunjanganTransport: 0,
          tunjanganMakan: 0,
          tunjanganJabatan: 0,
          lembur: 0,
          bonus: 0,
          potonganAbsensi: 0,
          potonganBpjs: 0,
          potonganPajak: 0,
          potonganPinjaman: 0,
          reimbursement: 0,
          statusPembayaran: 'belum',
          metodePembayaran: 'transfer',
          slipFileName: undefined,
        }
      : null)

  return (
    <div className="space-y-6">
      <div>
        <div className="text-sm font-semibold text-zinc-900">Payroll & Gaji</div>
        <div className="mt-1 text-sm text-zinc-500">Komponen gaji, proses payroll per periode, dan publikasi slip (lokal)</div>
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-sm font-semibold text-zinc-900">Periode</div>
            <div className="mt-1 text-sm text-zinc-500">Pilih periode untuk mengatur komponen dan proses payroll</div>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={periodId}
              onChange={(e) => {
                setPeriodId(e.target.value)
                setForm(null)
              }}
              className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
            >
              {periods.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.periodCode} ({p.status})
                </option>
              ))}
            </select>
            <BarChart3 className="h-5 w-5 text-zinc-400" />
          </div>
        </div>

        {period ? (
          <div className="mt-4 rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-700">
            {period.periodCode}: {period.startDate} → {period.endDate}
          </div>
        ) : null}

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTab('komponen')}
            className={
              tab === 'komponen'
                ? 'rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white'
                : 'rounded-xl border border-zinc-200 bg-white px-4 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-50'
            }
          >
            Komponen Gaji
          </button>
          <button
            type="button"
            onClick={() => setTab('proses')}
            className={
              tab === 'proses'
                ? 'rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white'
                : 'rounded-xl border border-zinc-200 bg-white px-4 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-50'
            }
          >
            Proses Payroll
          </button>
        </div>
      </div>

      {tab === 'komponen' ? (
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="rounded-2xl border border-zinc-200 bg-white shadow-sm lg:col-span-1">
            <div className="border-b border-zinc-200 px-5 py-4">
              <div className="text-sm font-semibold text-zinc-900">Pilih Karyawan</div>
            </div>
            <div className="max-h-[520px] overflow-auto p-3">
              <div className="space-y-2">
                {employees.map((e) => (
                  <button
                    key={e.id}
                    type="button"
                    onClick={() => {
                      setSelectedEmployeeId(e.id)
                      setForm(null)
                    }}
                    className={
                      [
                        'w-full rounded-xl border px-3 py-3 text-left transition',
                        e.id === selectedEmployeeId ? 'border-blue-600 bg-blue-50' : 'border-zinc-200 bg-white hover:bg-zinc-50',
                      ].join(' ')
                    }
                  >
                    <div className="text-sm font-semibold text-zinc-900">{e.fullName}</div>
                    <div className="mt-1 text-xs text-zinc-500">{e.department} • {e.position}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm lg:col-span-2">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-semibold text-zinc-900">Komponen Gaji</div>
                <div className="mt-1 text-xs text-zinc-500">Nama: {selectedEmployee?.fullName ?? '-'}</div>
              </div>
              <Plus className="h-5 w-5 text-zinc-400" />
            </div>

            {componentForm ? (
              <form
                className="mt-4 space-y-4"
                onSubmit={(e) => {
                  e.preventDefault()
                  upsertPayrollComponent({ ...componentForm, periodId, employeeId: componentForm.employeeId })
                  setForm(null)
                }}
              >
                <div className="grid gap-3 md:grid-cols-3">
                  <label className="block">
                    <div className="mb-1 text-xs font-medium text-zinc-600">Gaji Pokok</div>
                    <input
                      value={String(componentForm.gajiPokok)}
                      onChange={(e) => setForm({ ...componentForm, gajiPokok: n(e.target.value) })}
                      className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                    />
                  </label>
                  <label className="block">
                    <div className="mb-1 text-xs font-medium text-zinc-600">Tunjangan Transport</div>
                    <input
                      value={String(componentForm.tunjanganTransport)}
                      onChange={(e) => setForm({ ...componentForm, tunjanganTransport: n(e.target.value) })}
                      className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                    />
                  </label>
                  <label className="block">
                    <div className="mb-1 text-xs font-medium text-zinc-600">Tunjangan Makan</div>
                    <input
                      value={String(componentForm.tunjanganMakan)}
                      onChange={(e) => setForm({ ...componentForm, tunjanganMakan: n(e.target.value) })}
                      className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                    />
                  </label>
                  <label className="block">
                    <div className="mb-1 text-xs font-medium text-zinc-600">Tunjangan Jabatan</div>
                    <input
                      value={String(componentForm.tunjanganJabatan)}
                      onChange={(e) => setForm({ ...componentForm, tunjanganJabatan: n(e.target.value) })}
                      className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                    />
                  </label>
                  <label className="block">
                    <div className="mb-1 text-xs font-medium text-zinc-600">Lembur</div>
                    <input
                      value={String(componentForm.lembur)}
                      onChange={(e) => setForm({ ...componentForm, lembur: n(e.target.value) })}
                      className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                    />
                  </label>
                  <label className="block">
                    <div className="mb-1 text-xs font-medium text-zinc-600">Bonus / Insentif</div>
                    <input
                      value={String(componentForm.bonus)}
                      onChange={(e) => setForm({ ...componentForm, bonus: n(e.target.value) })}
                      className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                    />
                  </label>
                </div>

                <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4">
                  <div className="text-sm font-semibold text-zinc-900">Potongan, BPJS & Pajak</div>
                  <div className="mt-3 grid gap-3 md:grid-cols-4">
                    <label className="block">
                      <div className="mb-1 text-xs font-medium text-zinc-600">Absensi</div>
                      <input
                        value={String(componentForm.potonganAbsensi)}
                        onChange={(e) => setForm({ ...componentForm, potonganAbsensi: n(e.target.value) })}
                        className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                      />
                    </label>
                    <label className="block">
                      <div className="mb-1 text-xs font-medium text-zinc-600">BPJS</div>
                      <input
                        value={String(componentForm.potonganBpjs)}
                        onChange={(e) => setForm({ ...componentForm, potonganBpjs: n(e.target.value) })}
                        className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                      />
                    </label>
                    <label className="block">
                      <div className="mb-1 text-xs font-medium text-zinc-600">Pajak</div>
                      <input
                        value={String(componentForm.potonganPajak)}
                        onChange={(e) => setForm({ ...componentForm, potonganPajak: n(e.target.value) })}
                        className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                      />
                    </label>
                    <label className="block">
                      <div className="mb-1 text-xs font-medium text-zinc-600">Pinjaman</div>
                      <input
                        value={String(componentForm.potonganPinjaman)}
                        onChange={(e) => setForm({ ...componentForm, potonganPinjaman: n(e.target.value) })}
                        className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                      />
                    </label>
                    <label className="block">
                      <div className="mb-1 text-xs font-medium text-zinc-600">Reimbursement</div>
                      <input
                        value={String(componentForm.reimbursement)}
                        onChange={(e) => setForm({ ...componentForm, reimbursement: n(e.target.value) })}
                        className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                      />
                    </label>
                    <label className="block">
                      <div className="mb-1 text-xs font-medium text-zinc-600">Status Pembayaran</div>
                      <select
                        value={componentForm.statusPembayaran as PayrollPaymentStatus}
                        onChange={(e) => setForm({ ...componentForm, statusPembayaran: e.target.value as PayrollPaymentStatus })}
                        className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                      >
                        <option value="belum">Belum</option>
                        <option value="sudah">Sudah</option>
                      </select>
                    </label>
                    <label className="block">
                      <div className="mb-1 text-xs font-medium text-zinc-600">Metode Pembayaran</div>
                      <select
                        value={componentForm.metodePembayaran as PayrollPaymentMethod}
                        onChange={(e) => setForm({ ...componentForm, metodePembayaran: e.target.value as PayrollPaymentMethod })}
                        className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                      >
                        <option value="transfer">Transfer</option>
                        <option value="tunai">Tunai</option>
                      </select>
                    </label>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                  >
                    <Save className="h-4 w-4" />
                    Simpan
                  </button>
                </div>
              </form>
            ) : (
              <div className="mt-4 text-sm text-zinc-500">Pilih karyawan untuk input komponen.</div>
            )}
          </div>
        </div>
      ) : null}

      {tab === 'proses' ? (
        <div className="space-y-4">
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-zinc-900">Proses Payroll</div>
                <div className="mt-1 text-xs text-zinc-500">Hitung total gaji otomatis (basic + tunjangan + lembur – potongan)</div>
              </div>
              <button
                type="button"
                onClick={() => runPayrollForPeriod(periodId)}
                className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Hitung Payroll
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-white shadow-sm">
            <div className="border-b border-zinc-200 px-5 py-4">
              <div className="text-sm font-semibold text-zinc-900">Payroll Runs</div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1060px] text-left text-sm">
                <thead className="bg-zinc-50 text-xs font-semibold text-zinc-600">
                  <tr>
                    <th className="px-5 py-3">Karyawan</th>
                    <th className="px-5 py-3">Gross</th>
                    <th className="px-5 py-3">Potongan</th>
                    <th className="px-5 py-3">Net</th>
                    <th className="px-5 py-3">Status Run</th>
                    <th className="px-5 py-3">Slip</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => {
                    const emp = employees.find((e) => e.id === r.employeeId)
                    return (
                      <tr key={r.id} className="border-t border-zinc-100">
                        <td className="px-5 py-3 font-medium text-zinc-900">{emp?.fullName ?? r.employeeId}</td>
                        <td className="px-5 py-3 text-zinc-700">{r.grossAmount.toLocaleString('id-ID')}</td>
                        <td className="px-5 py-3 text-zinc-700">{r.deductionAmount.toLocaleString('id-ID')}</td>
                        <td className="px-5 py-3 text-zinc-700">{r.netAmount.toLocaleString('id-ID')}</td>
                        <td className="px-5 py-3 text-zinc-700">{r.status}</td>
                        <td className="px-5 py-3">
                          <button
                            type="button"
                            onClick={() => publishPayslip({ payrollRunId: r.id })}
                            className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
                          >
                            <FileDown className="h-4 w-4" />
                            Publikasikan
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                  {rows.length === 0 ? (
                    <tr>
                      <td className="px-5 py-6 text-sm text-zinc-500" colSpan={6}>
                        Belum ada payroll run untuk periode ini. Pastikan komponen gaji sudah diisi.
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
