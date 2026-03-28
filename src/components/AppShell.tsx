import { Outlet } from 'react-router-dom'
import SidebarNav from '@/components/SidebarNav'
import TopBar from '@/components/TopBar'

export default function AppShell() {
  return (
    <div className="min-h-screen bg-[#F7F8FA]">
      <TopBar />
      <div className="mx-auto flex max-w-[1200px]">
        <SidebarNav />
        <main className="min-h-[calc(100vh-56px)] flex-1 px-4 py-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

