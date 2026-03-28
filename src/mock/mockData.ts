import type {
  ApprovalAction,
  AttendanceLog,
  Employee,
  HrRequest,
  PayrollPeriod,
  PayrollRun,
  Payslip,
} from '@/types/hrm'

export function todayIsoDate() {
  return new Date().toISOString().slice(0, 10)
}

export function nowIso() {
  return new Date().toISOString()
}

function daysAgoIso(n: number) {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d.toISOString().slice(0, 10)
}

export const seedEmployees: Employee[] = [
  {
    id: 'emp_1',
    employeeNo: 'EMP-0001',
    fullName: 'Admin HR',
    nik: '3174-0001',
    position: 'HR Manager',
    department: 'HR',
    joinDate: '2022-01-10',
    statusKontrak: 'tetap',
    phone: '081200000001',
    email: 'admin@hrm.local',
    address: 'Jakarta',
    education: 'S1',
    statusAktif: 'aktif',
    shift: 'Office',
  },
  {
    id: 'emp_2',
    employeeNo: 'EMP-0002',
    fullName: 'Atasan / Approver',
    nik: '3174-0002',
    position: 'Supervisor',
    department: 'Operasional',
    joinDate: '2021-05-03',
    statusKontrak: 'tetap',
    phone: '081200000002',
    email: 'manajemen@hrm.local',
    address: 'Bandung',
    education: 'S1',
    statusAktif: 'aktif',
    shift: 'Office',
  },
  {
    id: 'emp_3',
    employeeNo: 'EMP-0003',
    fullName: 'Karyawan Demo',
    nik: '3174-0003',
    position: 'Staff',
    department: 'Operasional',
    joinDate: '2023-02-14',
    statusKontrak: 'pkwt',
    contractEndDate: daysAgoIso(-30),
    phone: '081200000003',
    email: 'employee@hrm.local',
    address: 'Bekasi',
    education: 'D3',
    statusAktif: 'aktif',
    shift: 'Office',
  },
]

export const seedAttendanceLogs: AttendanceLog[] = [
  {
    id: 'att_1',
    employeeId: 'emp_3',
    workDate: daysAgoIso(1),
    checkInAt: new Date(`${daysAgoIso(1)}T08:06:00.000Z`).toISOString(),
    checkOutAt: new Date(`${daysAgoIso(1)}T17:03:00.000Z`).toISOString(),
    status: 'hadir',
    totalJamKerja: 8.95,
    statusLembur: false,
    source: 'pwa',
  },
]

export const seedRequests: HrRequest[] = [
  {
    id: 'req_1',
    employeeId: 'emp_3',
    type: 'cuti',
    jenisCuti: 'tahunan',
    startDate: daysAgoIso(-2),
    endDate: daysAgoIso(-1),
    totalHari: 2,
    keterangan: 'Keperluan keluarga',
    status: 'pending',
    createdAt: nowIso(),
  },
  {
    id: 'req_2',
    employeeId: 'emp_3',
    type: 'izin',
    startDate: daysAgoIso(6),
    endDate: daysAgoIso(6),
    totalHari: 1,
    keterangan: 'Urus administrasi',
    status: 'disetujui',
    createdAt: nowIso(),
  },
]

export const seedApprovals: ApprovalAction[] = [
  {
    id: 'appr_1',
    requestId: 'req_2',
    approverName: 'Manajemen',
    action: 'disetujui',
    note: 'Disetujui',
    actedAt: nowIso(),
  },
]

export const seedPayrollPeriods: PayrollPeriod[] = [
  {
    id: 'per_2025_12',
    periodCode: '2025-12',
    startDate: '2025-12-01',
    endDate: '2025-12-31',
    status: 'published',
  },
  {
    id: 'per_2026_01',
    periodCode: '2026-01',
    startDate: '2026-01-01',
    endDate: '2026-01-31',
    status: 'open',
  },
]

export const seedPayrollRuns: PayrollRun[] = [
  {
    id: 'run_1',
    periodId: 'per_2025_12',
    employeeId: 'emp_3',
    grossAmount: 6000000,
    deductionAmount: 350000,
    netAmount: 5650000,
    status: 'final',
  },
]

export const seedPayslips: Payslip[] = [
  {
    id: 'slip_1',
    payrollRunId: 'run_1',
    slipNo: 'SLIP-2025-12-0003',
    publishedAt: nowIso(),
  },
]
