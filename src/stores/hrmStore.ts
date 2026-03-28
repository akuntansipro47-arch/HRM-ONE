import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type {
  ApprovalAction,
  AttendanceLog,
  DokumenKaryawan,
  Employee,
  HrRequest,
  PayrollComponent,
  PayrollPeriod,
  PayrollRun,
  Payslip,
  RequestType,
  RiwayatPerubahanKaryawan,
} from '@/types/hrm'
import {
  nowIso,
  seedApprovals,
  seedAttendanceLogs,
  seedEmployees,
  seedPayrollPeriods,
  seedPayrollRuns,
  seedPayslips,
  seedRequests,
  todayIsoDate,
} from '@/mock/mockData'

function newId(prefix: string) {
  return `${prefix}_${Math.random().toString(16).slice(2)}_${Date.now().toString(16)}`
}

type HrmState = {
  employees: Employee[]
  dokumenKaryawan: DokumenKaryawan[]
  riwayatKaryawan: RiwayatPerubahanKaryawan[]
  attendanceLogs: AttendanceLog[]
  requests: HrRequest[]
  approvals: ApprovalAction[]
  payrollPeriods: PayrollPeriod[]
  payrollComponents: PayrollComponent[]
  payrollRuns: PayrollRun[]
  payslips: Payslip[]
  checkIn: (employeeId: string) => void
  checkOut: (employeeId: string) => void
  inputManualAttendance: (params: Omit<AttendanceLog, 'id'>) => void
  upsertEmployee: (employee: Employee) => void
  setEmployeeStatusAktif: (employeeId: string, statusAktif: Employee['statusAktif']) => void
  addDokumenKaryawan: (params: Omit<DokumenKaryawan, 'id' | 'uploadedAt'>) => void
  addRiwayatKaryawan: (params: Omit<RiwayatPerubahanKaryawan, 'id'>) => void
  createRequest: (params: {
    employeeId: string
    type: RequestType
    jenisCuti?: HrRequest['jenisCuti']
    startDate: string
    endDate: string
    totalHari?: number
    keterangan?: string
    attachmentName?: string
  }) => void
  cancelRequest: (requestId: string, employeeId: string) => void
  approveRequest: (params: { requestId: string; approverName: string; note?: string }) => void
  rejectRequest: (params: { requestId: string; approverName: string; note?: string }) => void
  upsertPayrollComponent: (component: PayrollComponent) => void
  runPayrollForPeriod: (periodId: string) => void
  publishPayslip: (params: { payrollRunId: string }) => void
  resetToSeed: () => void
}

export const useHrmStore = create<HrmState>()(
  persist(
    (set, get) => ({
      employees: seedEmployees,
      dokumenKaryawan: [],
      riwayatKaryawan: [],
      attendanceLogs: seedAttendanceLogs,
      requests: seedRequests,
      approvals: seedApprovals,
      payrollPeriods: seedPayrollPeriods,
      payrollComponents: [],
      payrollRuns: seedPayrollRuns,
      payslips: seedPayslips,
      checkIn: (employeeId) => {
        const workDate = todayIsoDate()
        const existing = get().attendanceLogs.find((l) => l.employeeId === employeeId && l.workDate === workDate)
        if (existing?.checkInAt) return
        const next: AttendanceLog = {
          id: existing?.id ?? newId('att'),
          employeeId,
          workDate,
          checkInAt: nowIso(),
          checkOutAt: existing?.checkOutAt,
          status: existing?.status ?? 'hadir',
          keterangan: existing?.keterangan,
          proofFileName: existing?.proofFileName,
          lokasi: existing?.lokasi,
          totalJamKerja: existing?.totalJamKerja,
          statusLembur: existing?.statusLembur,
          source: 'pwa',
        }
        set((s) => ({
          attendanceLogs: [
            ...s.attendanceLogs.filter((l) => !(l.employeeId === employeeId && l.workDate === workDate)),
            next,
          ],
        }))
      },
      checkOut: (employeeId) => {
        const workDate = todayIsoDate()
        const existing = get().attendanceLogs.find((l) => l.employeeId === employeeId && l.workDate === workDate)
        if (!existing?.checkInAt || existing.checkOutAt) return
        const checkOutAt = nowIso()
        const inMs = new Date(existing.checkInAt).getTime()
        const outMs = new Date(checkOutAt).getTime()
        const totalJamKerja = outMs > inMs ? Math.round(((outMs - inMs) / 36e5) * 100) / 100 : existing.totalJamKerja
        const next: AttendanceLog = {
          ...existing,
          checkOutAt,
          totalJamKerja,
        }
        set((s) => ({
          attendanceLogs: [
            ...s.attendanceLogs.filter((l) => !(l.employeeId === employeeId && l.workDate === workDate)),
            next,
          ],
        }))
      },
      inputManualAttendance: (params) => {
        const next: AttendanceLog = { ...params, id: newId('att') }
        set((s) => ({ attendanceLogs: [next, ...s.attendanceLogs] }))
      },
      upsertEmployee: (employee) => {
        set((s) => {
          const exists = s.employees.some((e) => e.id === employee.id)
          if (!exists) return { employees: [employee, ...s.employees] }
          return { employees: s.employees.map((e) => (e.id === employee.id ? employee : e)) }
        })
      },
      setEmployeeStatusAktif: (employeeId, statusAktif) =>
        set((s) => ({ employees: s.employees.map((e) => (e.id === employeeId ? { ...e, statusAktif } : e)) })),
      addDokumenKaryawan: ({ employeeId, jenis, fileName }) => {
        const next: DokumenKaryawan = { id: newId('doc'), employeeId, jenis, fileName, uploadedAt: nowIso() }
        set((s) => ({ dokumenKaryawan: [next, ...s.dokumenKaryawan] }))
      },
      addRiwayatKaryawan: (params) => {
        const next: RiwayatPerubahanKaryawan = { ...params, id: newId('hist') }
        set((s) => ({ riwayatKaryawan: [next, ...s.riwayatKaryawan] }))
      },
      createRequest: ({ employeeId, type, jenisCuti, startDate, endDate, totalHari, keterangan, attachmentName }) => {
        const next: HrRequest = {
          id: newId('req'),
          employeeId,
          type,
          jenisCuti,
          startDate,
          endDate,
          totalHari,
          keterangan,
          status: 'pending',
          attachmentName,
          createdAt: nowIso(),
        }
        set((s) => ({ requests: [next, ...s.requests] }))
      },
      cancelRequest: (requestId, employeeId) => {
        set((s) => ({
          requests: s.requests.map((r) => {
            if (r.id !== requestId) return r
            if (r.employeeId !== employeeId) return r
            if (r.status !== 'pending' && r.status !== 'draft') return r
            return { ...r, status: 'dibatalkan' }
          }),
        }))
      },
      approveRequest: ({ requestId, approverName, note }) => {
        const actedAt = nowIso()
        set((s) => ({
          requests: s.requests.map((r) => (r.id === requestId ? { ...r, status: 'disetujui' } : r)),
          approvals: [
            {
              id: newId('appr'),
              requestId,
              approverName,
              action: 'disetujui',
              note,
              actedAt,
            },
            ...s.approvals,
          ],
        }))
      },
      rejectRequest: ({ requestId, approverName, note }) => {
        const actedAt = nowIso()
        set((s) => ({
          requests: s.requests.map((r) => (r.id === requestId ? { ...r, status: 'ditolak' } : r)),
          approvals: [
            {
              id: newId('appr'),
              requestId,
              approverName,
              action: 'ditolak',
              note,
              actedAt,
            },
            ...s.approvals,
          ],
        }))
      },
      upsertPayrollComponent: (component) => {
        set((s) => {
          const exists = s.payrollComponents.some((c) => c.id === component.id)
          if (!exists) return { payrollComponents: [component, ...s.payrollComponents] }
          return { payrollComponents: s.payrollComponents.map((c) => (c.id === component.id ? component : c)) }
        })
      },
      runPayrollForPeriod: (periodId) => {
        const comps = get().payrollComponents.filter((c) => c.periodId === periodId)
        const existingByEmp = new Map(get().payrollRuns.filter((r) => r.periodId === periodId).map((r) => [r.employeeId, r]))
        const nextRuns: PayrollRun[] = comps.map((c) => {
          const grossAmount =
            c.gajiPokok +
            c.tunjanganTransport +
            c.tunjanganMakan +
            c.tunjanganJabatan +
            c.lembur +
            c.bonus +
            c.reimbursement
          const deductionAmount = c.potonganAbsensi + c.potonganBpjs + c.potonganPajak + c.potonganPinjaman
          const netAmount = Math.max(0, grossAmount - deductionAmount)
          const prev = existingByEmp.get(c.employeeId)
          return {
            id: prev?.id ?? newId('run'),
            periodId,
            employeeId: c.employeeId,
            grossAmount,
            deductionAmount,
            netAmount,
            status: 'calculated',
          }
        })
        set((s) => ({
          payrollRuns: [
            ...s.payrollRuns.filter((r) => r.periodId !== periodId),
            ...nextRuns,
          ],
        }))
      },
      publishPayslip: ({ payrollRunId }) => {
        const run = get().payrollRuns.find((r) => r.id === payrollRunId)
        if (!run) return
        const period = get().payrollPeriods.find((p) => p.id === run.periodId)
        const emp = get().employees.find((e) => e.id === run.employeeId)
        const slipNo = `SLIP-${period?.periodCode ?? run.periodId}-${emp?.employeeNo ?? run.employeeId}`
        const existing = get().payslips.find((s) => s.payrollRunId === payrollRunId)
        const next: Payslip = {
          id: existing?.id ?? newId('slip'),
          payrollRunId,
          slipNo,
          publishedAt: nowIso(),
        }
        set((s) => ({
          payslips: [next, ...s.payslips.filter((x) => x.payrollRunId !== payrollRunId)],
        }))
      },
      resetToSeed: () =>
        set({
          employees: seedEmployees,
          dokumenKaryawan: [],
          riwayatKaryawan: [],
          attendanceLogs: seedAttendanceLogs,
          requests: seedRequests,
          approvals: seedApprovals,
          payrollPeriods: seedPayrollPeriods,
          payrollComponents: [],
          payrollRuns: seedPayrollRuns,
          payslips: seedPayslips,
        }),
    }),
    {
      name: 'hrm-data',
    },
  ),
)
