import { BarChart3, CalendarCheck2, ClipboardList, FileText, LayoutDashboard, Settings, ShieldCheck, Users, UserPlus, TrendingUp, PieChart } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import type { Role } from '@/types/hrm'
import { useAuthStore } from '@/stores/authStore'

type NavItem = {
  to: string
  label: string
  icon: typeof LayoutDashboard
  roles: Role[]
}

const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, roles: ['karyawan', 'manajemen', 'admin_hr'] },
  { to: '/employees', label: 'Manajemen Karyawan', icon: Users, roles: ['admin_hr'] },
  { to: '/attendance', label: 'Absensi & Kehadiran', icon: CalendarCheck2, roles: ['karyawan', 'manajemen', 'admin_hr'] },
  { to: '/requests', label: 'Cuti & Izin', icon: ClipboardList, roles: ['karyawan', 'manajemen', 'admin_hr'] },
  { to: '/approvals', label: 'Approval', icon: ShieldCheck, roles: ['manajemen', 'admin_hr'] },
  { to: '/payroll', label: 'Payroll & Gaji', icon: BarChart3, roles: ['admin_hr'] },
  { to: '/payslips', label: 'Slip Gaji', icon: FileText, roles: ['karyawan', 'manajemen', 'admin_hr'] },
  { to: '/recruitment', label: 'Rekrutmen & Onboarding', icon: UserPlus, roles: ['admin_hr'] },
  { to: '/kpi', label: 'Evaluasi & KPI', icon: TrendingUp, roles: ['manajemen', 'admin_hr'] },
  { to: '/reports', label: 'Laporan & Analitik', icon: PieChart, roles: ['manajemen', 'admin_hr'] },
  { to: '/master', label: 'Master', icon: FileText, roles: ['admin_hr'] },
  { to: '/settings', label: 'Pengaturan', icon: Settings, roles: ['karyawan', 'manajemen', 'admin_hr'] },
]

export default function SidebarNav() {
  const user = useAuthStore((s) => s.user)
  const hasRole = useAuthStore((s) => s.hasRole)

  return (
    <aside className="hidden w-60 shrink-0 border-r border-zinc-200 bg-white md:block">
      <nav className="px-3 py-4">
        <div className="mb-4 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-3">
          <div className="text-sm font-semibold text-zinc-900">{user?.name ?? '-'}</div>
          <div className="mt-0.5 text-xs text-zinc-500">{user?.email ?? '-'}</div>
        </div>

        <ul className="space-y-1">
          {NAV_ITEMS.filter((i) => hasRole(i.roles)).map((item) => {
            const Icon = item.icon
            return (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  className={({ isActive }) =>
                    [
                      'flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition',
                      isActive ? 'bg-blue-600 text-white' : 'text-zinc-700 hover:bg-zinc-100',
                    ].join(' ')
                  }
                  end={item.to === '/'}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </NavLink>
              </li>
            )
          })}
        </ul>
      </nav>
    </aside>
  )
}
