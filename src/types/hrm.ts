export type Role = 'karyawan' | 'manajemen' | 'admin_hr'

export type AuthUser = {
  id: string
  email: string
  name: string
  role: Role
  employeeId: string
}

export type StatusAktif = 'aktif' | 'nonaktif'

export type StatusKontrak = 'tetap' | 'pkwt' | 'magang'

export type JenisDokumenKaryawan = 'ktp' | 'npwp' | 'cv' | 'kontrak' | 'lainnya'

export type DokumenKaryawan = {
  id: string
  employeeId: string
  jenis: JenisDokumenKaryawan
  fileName: string
  uploadedAt: string
}

export type RiwayatPerubahanKaryawan = {
  id: string
  employeeId: string
  jenis: 'mutasi' | 'promosi' | 'resign'
  dariDepartemen?: string
  keDepartemen?: string
  dariJabatan?: string
  keJabatan?: string
  tanggalEfektif: string
  catatan?: string
}

export type Employee = {
  id: string
  employeeNo: string
  fullName: string
  nik: string
  position: string
  department: string
  joinDate: string
  statusKontrak: StatusKontrak
  contractEndDate?: string
  phone: string
  email: string
  address: string
  education: string
  statusAktif: StatusAktif
  shift: string
}

export type AttendanceStatus = 'hadir' | 'izin' | 'sakit' | 'cuti' | 'alpha'

export type AttendanceSource = 'pwa' | 'manual' | 'fingerprint' | 'face'

export type AttendanceLog = {
  id: string
  employeeId: string
  workDate: string
  checkInAt?: string
  checkOutAt?: string
  status: AttendanceStatus
  keterangan?: string
  proofFileName?: string
  lokasi?: string
  totalJamKerja?: number
  statusLembur?: boolean
  source: AttendanceSource
}

export type RequestType = 'cuti' | 'izin' | 'lembur'

export type RequestStatus = 'draft' | 'pending' | 'disetujui' | 'ditolak' | 'dibatalkan'

export type JenisCuti = 'tahunan' | 'sakit' | 'khusus' | 'melahirkan'

export type HrRequest = {
  id: string
  employeeId: string
  type: RequestType
  jenisCuti?: JenisCuti
  startDate: string
  endDate: string
  totalHari?: number
  keterangan?: string
  status: RequestStatus
  attachmentName?: string
  createdAt: string
}

export type ApprovalAction = {
  id: string
  requestId: string
  approverName: string
  action: 'disetujui' | 'ditolak'
  note?: string
  actedAt: string
}

export type PayrollPeriod = {
  id: string
  periodCode: string
  startDate: string
  endDate: string
  status: 'open' | 'locked' | 'published'
}

export type PayrollPaymentStatus = 'belum' | 'sudah'

export type PayrollPaymentMethod = 'transfer' | 'tunai'

export type PayrollComponent = {
  id: string
  employeeId: string
  periodId: string
  gajiPokok: number
  tunjanganTransport: number
  tunjanganMakan: number
  tunjanganJabatan: number
  lembur: number
  bonus: number
  potonganAbsensi: number
  potonganBpjs: number
  potonganPajak: number
  potonganPinjaman: number
  reimbursement: number
  statusPembayaran: PayrollPaymentStatus
  metodePembayaran: PayrollPaymentMethod
  slipFileName?: string
}

export type PayrollRun = {
  id: string
  periodId: string
  employeeId: string
  grossAmount: number
  deductionAmount: number
  netAmount: number
  status: 'calculated' | 'final'
}

export type Payslip = {
  id: string
  payrollRunId: string
  slipNo: string
  publishedAt?: string
}

export type KandidatStatus = 'screening' | 'interview' | 'diterima' | 'ditolak'

export type Kandidat = {
  id: string
  namaKandidat: string
  posisiDilamar: string
  statusProses: KandidatStatus
  jadwalInterview?: string
  interviewer?: string
  fileCvName?: string
  tanggalMulaiKerja?: string
}

export type OnboardingChecklist = {
  dokumen: boolean
  training: boolean
  orientasi: boolean
}

export type Onboarding = {
  id: string
  kandidatId: string
  checklist: OnboardingChecklist
  status: 'selesai' | 'belum'
}

export type Kpi = {
  id: string
  employeeId: string
  periode: string
  target: string
  realisasi: string
  nilaiKpi: number
  catatan?: string
  status: 'memenuhi' | 'tidak_memenuhi'
  tanggalEvaluasi: string
  reviewer: string
}
