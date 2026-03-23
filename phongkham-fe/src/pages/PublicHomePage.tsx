import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarPlus, Phone, Sparkles, Stethoscope } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { Card, CardContent } from '@/components/ui/card'
import axios from 'axios'

const API = import.meta.env.VITE_API_BASE_URL || 'https://localhost:7032'

type DichVu = { id: number; maDichVu: string; ten: string; moTa?: string | null; gia: number }

export function PublicHomePage() {
  const [dichVu, setDichVu] = useState<DichVu[]>([])
  const [err, setErr] = useState(false)

  useEffect(() => {
    void (async () => {
      try {
        const { data } = await axios.get<DichVu[]>(`${API}/api/public/dich-vu`)
        setDichVu(data)
        setErr(false)
      } catch {
        setErr(true)
        setDichVu([])
      }
    })()
  }, [])

  const money = (n: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n)

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50 via-white to-teal-50/40 text-slate-800">
      <header className="border-b border-sky-100/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-600 text-white shadow-md">
              <Sparkles className="h-6 w-6" aria-hidden />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-sky-700">Nha khoa Tâm Đức</p>
              <p className="text-lg font-bold text-slate-900">Khám Răng Hàm Mặt</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              to="/dat-lich"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-emerald-600 px-4 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
            >
              <CalendarPlus className="h-4 w-4" />
              Đặt lịch khám
            </Link>
            <Link
              to="/login"
              className="inline-flex h-10 items-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Đăng nhập nhân viên
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-12 px-5 py-10">
        <section className="text-center">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
            Chăm sóc nụ cười của bạn
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-slate-600">
            Xem bảng giá dịch vụ công khai, chọn bác sĩ và khung giờ phù hợp —{' '}
            <strong>không cần tài khoản</strong> để đặt lịch.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/dat-lich"
              className={cn(buttonVariants({ variant: 'default' }), 'h-11 bg-sky-600 px-6 hover:bg-sky-700')}
            >
              Bắt đầu đặt lịch
            </Link>
            <span className="inline-flex h-11 items-center gap-2 rounded-md border border-slate-200 bg-white px-5 text-sm font-medium text-slate-600">
              <Phone className="h-4 w-4 text-sky-600" />
              Hotline: cập nhật SĐT phòng khám tại đây
            </span>
          </div>
        </section>

        <section>
          <div className="mb-4 flex items-center gap-2">
            <Stethoscope className="h-5 w-5 text-sky-600" />
            <h2 className="text-xl font-bold text-slate-900">Dịch vụ &amp; bảng giá tham khảo</h2>
          </div>
          <p className="mb-6 text-sm text-slate-600">
            Danh sách lấy từ hệ thống (chỉ dịch vụ đang mở). Phòng khám không bán &quot;sản phẩm&quot; online trong
            phiên bản này — tập trung dịch vụ nha khoa.
          </p>
          {err && (
            <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              Không tải được dịch vụ. Kiểm tra backend và <code className="rounded bg-white px-1">VITE_API_BASE_URL</code>.
            </p>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            {dichVu.map((d) => (
              <Card key={d.id} className="border-sky-100 shadow-sm transition-shadow hover:shadow-md">
                <CardContent className="p-5">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-sky-600">{d.maDichVu}</p>
                  <h3 className="mt-1 text-lg font-semibold text-slate-900">{d.ten}</h3>
                  {d.moTa && <p className="mt-2 text-sm text-slate-600">{d.moTa}</p>}
                  <p className="mt-3 text-lg font-bold text-emerald-700">{money(d.gia)}</p>
                </CardContent>
              </Card>
            ))}
          </div>
          {dichVu.length === 0 && !err && (
            <p className="text-center text-sm text-slate-500">Chưa có dịch vụ nào được cấu hình (Owner thêm tại quản trị).</p>
          )}
        </section>

        <section className="rounded-2xl border border-sky-100 bg-sky-50/50 p-6 text-center">
          <p className="font-medium text-slate-800">Sẵn sàng chọn giờ khám?</p>
          <Link
            to="/dat-lich"
            className="mt-3 inline-flex text-sm font-semibold text-sky-700 underline-offset-4 hover:underline"
          >
            Mở trang đặt lịch có lịch tuần →
          </Link>
        </section>
      </main>

      <footer className="border-t border-slate-200 py-6 text-center text-xs text-slate-500">
        © Nha khoa Tâm Đức — Bài tập hệ thống quản lý phòng khám RHM
      </footer>
    </div>
  )
}
