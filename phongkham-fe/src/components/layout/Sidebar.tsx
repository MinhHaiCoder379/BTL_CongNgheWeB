import { Link, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  Calendar,
  FileText,
  CalendarPlus,
  Sparkles,
  Stethoscope,
  UserCog,
  ClipboardList,
  Home,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { getAccessToken } from '@/lib/authToken'
import { getRoleFromToken } from '@/lib/jwtRole'

const mainNav = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/patients', label: 'Bệnh nhân', icon: Users },
  { to: '/appointments', label: 'Lịch hẹn', icon: Calendar },
  { to: '/invoices', label: 'Hóa đơn', icon: FileText },
] as const

const catalogNav = [
  { to: '/bac-si', label: 'Bác sĩ', icon: Stethoscope },
  { to: '/nhan-vien', label: 'Nhân viên', icon: UserCog },
  { to: '/dich-vu', label: 'Dịch vụ', icon: ClipboardList },
] as const

export function Sidebar() {
  const location = useLocation()
  const role = getRoleFromToken(getAccessToken())
  const roleLabel = role === 'Owner' ? 'Chủ PK' : role === 'Staff' ? 'Nhân viên' : 'Đã đăng nhập'

  return (
    <aside className="flex w-60 flex-col border-r border-slate-800/80 bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 text-slate-100 shadow-xl">
      <div className="border-b border-slate-700/60 px-5 py-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/20 ring-1 ring-teal-400/40">
            <Sparkles className="h-5 w-5 text-teal-300" aria-hidden />
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-teal-300/90">Nha khoa</p>
            <h2 className="text-base font-semibold tracking-tight text-white">Tâm Đức</h2>
          </div>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-slate-400">Hệ thống quản lý phòng khám RHM</p>
        <p className="mt-2 inline-block rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-medium text-teal-200">
          {roleLabel}
        </p>
      </div>
      <nav className="flex flex-1 flex-col gap-1 p-3">
        <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Công việc</p>
        {mainNav.map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className={cn(
              'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all',
              location.pathname === to
                ? 'bg-teal-600/90 text-white shadow-md shadow-teal-900/40'
                : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
            )}
          >
            <Icon className="h-4 w-4 shrink-0 opacity-90" />
            {label}
          </Link>
        ))}
        <p className="mt-4 px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
          Danh mục
        </p>
        {catalogNav.map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className={cn(
              'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all',
              location.pathname === to
                ? 'bg-teal-600/90 text-white shadow-md shadow-teal-900/40'
                : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
            )}
          >
            <Icon className="h-4 w-4 shrink-0 opacity-90" />
            {label}
          </Link>
        ))}
      </nav>
      <div className="space-y-2 border-t border-slate-700/60 p-3">
        <Link
          to="/"
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-800/80 hover:text-white"
        >
          <Home className="h-4 w-4 shrink-0" />
          Trang chủ khách
        </Link>
        <Link
          to="/dat-lich"
          className="flex items-center gap-3 rounded-lg border border-teal-500/30 bg-teal-950/40 px-3 py-2.5 text-sm font-medium text-teal-100 transition-colors hover:border-teal-400/50 hover:bg-teal-900/30"
        >
          <CalendarPlus className="h-4 w-4 shrink-0" />
          Đặt lịch (khách)
        </Link>
      </div>
    </aside>
  )
}
