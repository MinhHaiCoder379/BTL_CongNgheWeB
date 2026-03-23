import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { LogOut, Stethoscope } from 'lucide-react'
import { clearAccessToken, getAccessToken } from '@/lib/authToken'
import { getRoleFromToken } from '@/lib/jwtRole'

export function Header() {
  const navigate = useNavigate()
  const role = getRoleFromToken(getAccessToken())
  const roleLine =
    role === 'Owner' ? 'Chủ phòng khám' : role === 'Staff' ? 'Nhân viên / Lễ tân' : 'Tài khoản nội bộ'

  function handleLogout() {
    clearAccessToken()
    navigate('/login', { replace: true })
  }

  return (
    <header className="flex h-16 items-center justify-between border-b border-border/80 bg-white/90 px-6 backdrop-blur-sm">
      <div className="flex items-center gap-3">
        <div className="hidden sm:flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Stethoscope className="h-5 w-5" aria-hidden />
        </div>
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Phòng khám
          </p>
          <p className="text-sm font-semibold text-foreground">Nha khoa Tâm Đức</p>
          <p className="text-xs text-muted-foreground">{roleLine}</p>
        </div>
      </div>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="gap-2 border-border"
        onClick={handleLogout}
      >
        <LogOut className="h-4 w-4" />
        Đăng xuất
      </Button>
    </header>
  )
}
