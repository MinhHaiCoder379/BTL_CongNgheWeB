import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Card, CardContent } from '@/components/ui/card'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { Banknote, CalendarClock, Receipt, ArrowRight, Info } from 'lucide-react'
import { apiClient } from '@/lib/apiClient'

function money(n: number) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n)
}

export function DashboardPage() {
  const [todayRevenue, setTodayRevenue] = useState<number | null>(null)
  const [todayAppts, setTodayAppts] = useState<number | null>(null)
  const [totalDebt, setTotalDebt] = useState<number | null>(null)
  const [err, setErr] = useState(false)

  useEffect(() => {
    void (async () => {
      try {
        const { data } = await apiClient.get<{
          todayAppointments: number
          todayRevenue: number
          totalDebt: number
        }>('/api/Dashboard/stats')
        setTodayAppts(data.todayAppointments)
        setTodayRevenue(data.todayRevenue)
        setTotalDebt(data.totalDebt)
        setErr(false)
      } catch {
        setErr(true)
        setTodayAppts(0)
        setTodayRevenue(0)
        setTotalDebt(0)
      }
    })()
  }, [])

  const stats = [
    {
      title: 'Doanh thu hôm nay',
      value: todayRevenue === null ? '…' : money(todayRevenue),
      hint: 'Tổng đã thanh toán trên HĐ theo ngày UTC — API Dashboard/stats',
      icon: Banknote,
      accent: 'from-teal-500/15 to-cyan-500/10',
      iconBg: 'bg-teal-600/15 text-teal-700',
    },
    {
      title: 'Lịch khám hôm nay',
      value: todayAppts === null ? '…' : String(todayAppts),
      hint: 'Số lịch trong ngày UTC, trừ Hủy',
      icon: CalendarClock,
      accent: 'from-sky-500/15 to-blue-500/10',
      iconBg: 'bg-sky-600/15 text-sky-700',
    },
    {
      title: 'Tổng nợ cần thu',
      value: totalDebt === null ? '…' : money(totalDebt),
      hint: 'Tổng còn nợ toàn hệ thống',
      icon: Receipt,
      accent: 'from-emerald-500/12 to-teal-500/10',
      iconBg: 'bg-emerald-600/15 text-emerald-700',
    },
  ] as const

  return (
    <div className="space-y-8 p-6 md:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
            Dashboard
          </h1>
          <p className="mt-1 max-w-xl text-sm text-muted-foreground">
            Tổng quan cho nhân viên và chủ phòng khám (Staff / Owner).
          </p>
        </div>
        <Link
          to="/dat-lich"
          className={cn(
            buttonVariants({ variant: 'default' }),
            'shrink-0 gap-2 self-start sm:self-auto'
          )}
        >
          Mở lịch đặt hẹn
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {err && (
        <p className="text-sm text-amber-700">
          Không gọi được /api/Dashboard/stats — kiểm tra backend và biến VITE_API_BASE_URL.
        </p>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        {stats.map(({ title, value, hint, icon: Icon, accent, iconBg }) => (
          <Card
            key={title}
            className="overflow-hidden border-border/80 shadow-sm transition-shadow hover:shadow-md"
          >
            <div className={`bg-gradient-to-br ${accent} px-5 pb-0 pt-5`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    {title}
                  </p>
                  <p className="mt-2 text-3xl font-bold tabular-nums tracking-tight text-foreground">
                    {value}
                  </p>
                </div>
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconBg}`}
                >
                  <Icon className="h-5 w-5" aria-hidden />
                </div>
              </div>
            </div>
            <CardContent className="pt-4 pb-5">
              <p className="text-xs text-muted-foreground">{hint}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex gap-3 rounded-xl border border-dashed border-border bg-card/60 px-4 py-3 text-sm text-muted-foreground">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
        <p>
          Khách: <code className="rounded bg-muted px-1 text-xs">/</code> (dịch vụ) và{' '}
          <code className="rounded bg-muted px-1 text-xs">/dat-lich</code> (đặt lịch, không cần đăng nhập).
          Khu vực này là <strong className="text-foreground">nội bộ</strong> — cần đăng nhập. Swagger chỉ là
          tài liệu API.
        </p>
      </div>
    </div>
  )
}
