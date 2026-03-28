import { useMemo } from 'react'
import { Bell, CalendarCheck2, ClipboardList, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import StatCard from '@/components/StatCard'
import { useAuthStore } from '@/stores/authStore'
import { useHrmStore } from '@/stores/hrmStore'
import { todayIsoDate } from '@/mock/mockData'
import { roleLabel } from '@/lib/utils'

function daysUntil(dateIso: string) {
  const t = new Date(dateIso).getTime()
  if (!Number.isFinite(t)) return null
  const now = new Date()
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  return Math.ceil((t - startToday) / 86400000)
}

export default function Dashboard() {
  const user = useAuthStore((s) => s.user)
  const employees = useHrmStore((s) => s.employees)
  const attendanceLogs = useHrmStore((s) => s.attendanceLogs)
  const requests = useHrmStore((s) => s.requests)

  const today = todayIsoDate()
  const myEmployeeId = user?.employeeId ?? ''
  const todayAttendance = attendanceLogs.find((l) => l.employeeId === myEmployeeId && l.workDate === today)
  const pendingApprovals = requests.filter((r) => r.status === 'pending').length
  const myPending = requests.filter((r) => r.employeeId === myEmployeeId && r.status === 'pending').length
  const activeEmployees = employees.filter((e) => e.statusAktif === 'aktif').length

  const kontrakAkanBerakhir = useMemo(() => {
    return employees
      .filter((e) => e.statusAktif === 'aktif' && e.statusKontrak === 'pkwt' && !!e.contractEndDate)
      .map((e) => {
        const d = e.contractEndDate ? daysUntil(e.contractEndDate) : null
        return d === null ? null : { employeeNo: e.employeeNo, fullName: e.fullName, contractEndDate: e.contractEndDate!, days: d }
      })
      .filter(Boolean)
      .filter((x) => x!.days >= 0 && x!.days <= 30)
      .sort((a, b) => (a!.days < b!.days ? -1 : 1))
  }, [employees])

  const notifikasiPengajuan = useMemo(() => {
    return requests
      .filter((r) => r.status === 'pending' && (r.type === 'cuti' || r.type === 'izin'))
      .slice(0, 5)
  }, [requests])

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-sm font-semibold text-zinc-900">Dashboard</div>
          <div className="mt-1 text-sm text-zinc-500">Selamat datang, {user?.name ?? '-'} ({user?.role ? roleLabel(user.role) : '-'})</div>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-600">
          Hari ini: <span className="font-semibold text-zinc-900">{today}</span>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Kehadiran Hari Ini"
          value={todayAttendance?.checkInAt ? 'Sudah check-in' : 'Belum check-in'}
          hint={todayAttendance?.checkInAt ? `Check-in: ${new Date(todayAttendance.checkInAt).toLocaleTimeString('id-ID')}` : 'Gunakan menu Absensi'}
          icon={<CalendarCheck2 className="h-5 w-5" />}
        />
        <StatCard
          title="Pengajuan Saya (Pending)"
          value={myPending}
          hint="Cuti/Izin/Lembur"
          icon={<ClipboardList className="h-5 w-5" />}
        />
        <StatCard
          title="Karyawan Aktif"
          value={activeEmployees}
          hint="Total data karyawan"
          icon={<Users className="h-5 w-5" />}
        />
        <StatCard
          title="Approval Pending"
          value={pendingApprovals}
          hint="Untuk Manajemen/Admin HR"
          icon={<Bell className="h-5 w-5" />}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm lg:col-span-2">
          <div className="text-sm font-semibold text-zinc-900">Shortcut</div>
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            <Link
              to="/attendance"
              className="rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm font-semibold text-zinc-900 hover:bg-zinc-100"
            >
              Check-in / Check-out
              <div className="mt-1 text-xs font-normal text-zinc-500">Catat kehadiran hari ini</div>
            </Link>
            <Link
              to="/requests"
              className="rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm font-semibold text-zinc-900 hover:bg-zinc-100"
            >
              Ajukan Cuti / Izin / Lembur
              <div className="mt-1 text-xs font-normal text-zinc-500">Buat pengajuan dan pantau status</div>
            </Link>
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
          <div className="text-sm font-semibold text-zinc-900">Notifikasi</div>
          <div className="mt-3 space-y-2">
            {notifikasiPengajuan.map((r) => (
              <div key={r.id} className="rounded-xl border border-zinc-200 bg-white px-3 py-2">
                <div className="flex items-center justify-between gap-3">
                  <div className="text-sm font-medium text-zinc-900">{r.type.toUpperCase()}</div>
                  <div className="text-xs font-semibold text-zinc-700">{r.status}</div>
                </div>
                <div className="mt-1 text-xs text-zinc-500">{r.startDate} → {r.endDate}</div>
              </div>
            ))}
            {notifikasiPengajuan.length === 0 ? <div className="text-sm text-zinc-500">Tidak ada pengajuan cuti/izin pending.</div> : null}

            <div className="pt-2">
              <div className="text-sm font-semibold text-zinc-900">Reminder Kontrak Berakhir</div>
              <div className="mt-2 space-y-2">
                {kontrakAkanBerakhir.slice(0, 4).map((e) => (
                  <div key={e!.employeeNo} className="rounded-xl border border-zinc-200 bg-white px-3 py-2">
                    <div className="flex items-center justify-between gap-3">
                      <div className="text-sm font-medium text-zinc-900">{e!.fullName}</div>
                      <div className="text-xs font-semibold text-zinc-700">H-{e!.days}</div>
                    </div>
                    <div className="mt-1 text-xs text-zinc-500">Berakhir: {e!.contractEndDate}</div>
                  </div>
                ))}
                {kontrakAkanBerakhir.length === 0 ? <div className="text-sm text-zinc-500">Tidak ada kontrak akan berakhir (30 hari).</div> : null}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
