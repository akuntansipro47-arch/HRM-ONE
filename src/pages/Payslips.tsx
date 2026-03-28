import { useMemo } from 'react'
import { FileDown } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { useHrmStore } from '@/stores/hrmStore'

function printHtml(title: string, bodyHtml: string) {
  const w = window.open('', '_blank', 'noopener,noreferrer')
  if (!w) return
  w.document.open()
  w.document.write(`<!doctype html><html><head><meta charset="utf-8" /><title>${title}</title><style>
    body { font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; padding: 24px; color: #111827; }
    .h { display:flex; justify-content:space-between; align-items:flex-start; gap:16px; }
    .card { border:1px solid #e5e7eb; border-radius:12px; padding:16px; margin-top:12px; }
    table { width:100%; border-collapse: collapse; margin-top: 8px; }
    th, td { border-bottom:1px solid #e5e7eb; padding:8px 0; text-align:left; font-size:12px; }
    .muted { color:#6b7280; font-size:12px; }
    .big { font-size:20px; font-weight:700; }
  </style></head><body>${bodyHtml}</body></html>`)
  w.document.close()
  w.focus()
  w.print()
  w.close()
}

export default function Payslips() {
  const user = useAuthStore((s) => s.user)
  const employees = useHrmStore((s) => s.employees)
  const periods = useHrmStore((s) => s.payrollPeriods)
  const runs = useHrmStore((s) => s.payrollRuns)
  const payslips = useHrmStore((s) => s.payslips)
  const payrollComponents = useHrmStore((s) => s.payrollComponents)

  const myEmployeeId = user?.employeeId ?? ''
  const isAdmin = user?.role === 'admin_hr'

  const rows = useMemo(() => {
    const runsById = new Map(runs.map((r) => [r.id, r]))
    const periodsById = new Map(periods.map((p) => [p.id, p]))
    const compByKey = new Map(payrollComponents.map((c) => [`${c.periodId}:${c.employeeId}`, c]))
    return payslips
      .map((s) => {
        const run = runsById.get(s.payrollRunId)
        if (!run) return null
        if (!isAdmin && run.employeeId !== myEmployeeId) return null
        const emp = employees.find((e) => e.id === run.employeeId)
        const per = periodsById.get(run.periodId)
        const comp = compByKey.get(`${run.periodId}:${run.employeeId}`)
        return {
          id: s.id,
          slipNo: s.slipNo,
          employeeName: emp?.fullName ?? run.employeeId,
          periodCode: per?.periodCode ?? run.periodId,
          net: run.netAmount,
          publishedAt: s.publishedAt,
          payrollRunId: run.id,
          gross: run.grossAmount,
          deduction: run.deductionAmount,
          comp,
          employee: emp,
          period: per,
        }
      })
      .filter(Boolean)
  }, [employees, isAdmin, myEmployeeId, payrollComponents, payslips, periods, runs])

  return (
    <div className="space-y-6">
      <div>
        <div className="text-sm font-semibold text-zinc-900">Slip Gaji</div>
        <div className="mt-1 text-sm text-zinc-500">Riwayat slip gaji (mock)</div>
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white shadow-sm">
        <div className="border-b border-zinc-200 px-5 py-4">
          <div className="text-sm font-semibold text-zinc-900">Daftar Slip</div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="bg-zinc-50 text-xs font-semibold text-zinc-600">
              <tr>
                <th className="px-5 py-3">Slip No</th>
                <th className="px-5 py-3">Karyawan</th>
                <th className="px-5 py-3">Periode</th>
                <th className="px-5 py-3">Net</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r!.id} className="border-t border-zinc-100">
                  <td className="px-5 py-3 font-medium text-zinc-900">{r!.slipNo}</td>
                  <td className="px-5 py-3 text-zinc-700">{r!.employeeName}</td>
                  <td className="px-5 py-3 text-zinc-700">{r!.periodCode}</td>
                  <td className="px-5 py-3 text-zinc-700">{r!.net.toLocaleString('id-ID')}</td>
                  <td className="px-5 py-3 text-zinc-700">{r!.publishedAt ? 'published' : 'draft'}</td>
                  <td className="px-5 py-3">
                    <button
                      type="button"
                      onClick={() => {
                        const comp = r!.comp
                        const emp = r!.employee
                        const per = r!.period
                        const html = `
                          <div class="h">
                            <div>
                              <div class="big">Slip Gaji</div>
                              <div class="muted">${r!.slipNo}</div>
                            </div>
                            <div class="muted">
                              <div>Periode: <b>${per?.periodCode ?? r!.periodCode}</b></div>
                              <div>Diterbitkan: <b>${r!.publishedAt ? new Date(r!.publishedAt).toLocaleString('id-ID') : '-'}</b></div>
                            </div>
                          </div>
                          <div class="card">
                            <div><b>${emp?.fullName ?? r!.employeeName}</b></div>
                            <div class="muted">${emp?.employeeNo ?? ''} • ${emp?.department ?? ''} • ${emp?.position ?? ''}</div>
                          </div>
                          <div class="card">
                            <div><b>Ringkasan</b></div>
                            <table>
                              <tr><th>Gross</th><td>${r!.gross.toLocaleString('id-ID')}</td></tr>
                              <tr><th>Potongan</th><td>${r!.deduction.toLocaleString('id-ID')}</td></tr>
                              <tr><th>Net</th><td><b>${r!.net.toLocaleString('id-ID')}</b></td></tr>
                            </table>
                          </div>
                          ${comp ? `
                          <div class="card">
                            <div><b>Komponen</b></div>
                            <table>
                              <tr><th>Gaji Pokok</th><td>${comp.gajiPokok.toLocaleString('id-ID')}</td></tr>
                              <tr><th>Tunjangan (Transport)</th><td>${comp.tunjanganTransport.toLocaleString('id-ID')}</td></tr>
                              <tr><th>Tunjangan (Makan)</th><td>${comp.tunjanganMakan.toLocaleString('id-ID')}</td></tr>
                              <tr><th>Tunjangan (Jabatan)</th><td>${comp.tunjanganJabatan.toLocaleString('id-ID')}</td></tr>
                              <tr><th>Lembur</th><td>${comp.lembur.toLocaleString('id-ID')}</td></tr>
                              <tr><th>Bonus</th><td>${comp.bonus.toLocaleString('id-ID')}</td></tr>
                              <tr><th>Reimbursement</th><td>${comp.reimbursement.toLocaleString('id-ID')}</td></tr>
                              <tr><th>Potongan (Absensi)</th><td>${comp.potonganAbsensi.toLocaleString('id-ID')}</td></tr>
                              <tr><th>Potongan (BPJS)</th><td>${comp.potonganBpjs.toLocaleString('id-ID')}</td></tr>
                              <tr><th>Potongan (Pajak)</th><td>${comp.potonganPajak.toLocaleString('id-ID')}</td></tr>
                              <tr><th>Potongan (Pinjaman)</th><td>${comp.potonganPinjaman.toLocaleString('id-ID')}</td></tr>
                            </table>
                            <div class="muted" style="margin-top:10px">Status Pembayaran: <b>${comp.statusPembayaran}</b> • Metode: <b>${comp.metodePembayaran}</b></div>
                          </div>
                          ` : ''}
                        `
                        printHtml(`Slip ${r!.slipNo}`, html)
                      }}
                      className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
                    >
                      <FileDown className="h-4 w-4" />
                      Unduh (PDF)
                    </button>
                  </td>
                </tr>
              ))}
              {rows.length === 0 ? (
                <tr>
                  <td className="px-5 py-6 text-sm text-zinc-500" colSpan={6}>
                    Belum ada slip.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
