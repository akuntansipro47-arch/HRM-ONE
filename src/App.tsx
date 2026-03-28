import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import AppShell from '@/components/AppShell'
import RequireAuth from '@/components/RequireAuth'
import RoleGate from '@/components/RoleGate'
import Approvals from '@/pages/Approvals'
import Attendance from '@/pages/Attendance'
import Dashboard from '@/pages/Dashboard'
import Employees from '@/pages/Employees'
import Login from '@/pages/Login'
import Master from '@/pages/Master'
import NotFound from '@/pages/NotFound'
import Payroll from '@/pages/Payroll'
import Payslips from '@/pages/Payslips'
import Recruitment from '@/pages/Recruitment'
import Reports from '@/pages/Reports'
import Requests from '@/pages/Requests'
import Settings from '@/pages/Settings'
import Kpi from '@/pages/Kpi'

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route element={<RequireAuth />}>
          <Route element={<AppShell />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/attendance" element={<Attendance />} />
            <Route path="/requests" element={<Requests />} />

            <Route
              path="/approvals"
              element={
                <RoleGate roles={['manajemen', 'admin_hr']}>
                  <Approvals />
                </RoleGate>
              }
            />
            <Route
              path="/employees"
              element={
                <RoleGate roles={['admin_hr']}>
                  <Employees />
                </RoleGate>
              }
            />
            <Route
              path="/master"
              element={
                <RoleGate roles={['admin_hr']}>
                  <Master />
                </RoleGate>
              }
            />
            <Route
              path="/payroll"
              element={
                <RoleGate roles={['admin_hr']}>
                  <Payroll />
                </RoleGate>
              }
            />
            <Route
              path="/recruitment"
              element={
                <RoleGate roles={['admin_hr']}>
                  <Recruitment />
                </RoleGate>
              }
            />
            <Route
              path="/kpi"
              element={
                <RoleGate roles={['manajemen', 'admin_hr']}>
                  <Kpi />
                </RoleGate>
              }
            />
            <Route
              path="/reports"
              element={
                <RoleGate roles={['manajemen', 'admin_hr']}>
                  <Reports />
                </RoleGate>
              }
            />
            <Route path="/payslips" element={<Payslips />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Route>
      </Routes>
    </Router>
  )
}
