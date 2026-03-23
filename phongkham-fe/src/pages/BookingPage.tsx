import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'
import type { DateSelectArg, EventInput } from '@fullcalendar/core'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const API = import.meta.env.VITE_API_BASE_URL || 'https://localhost:7032'

type BacSi = { id: number; maBacSi: string; hoTen: string; chuyenMon?: string | null }
type DichVu = { id: number; maDichVu: string; ten: string; gia: number }
type BusySlot = { start: string; end: string }

export function BookingPage() {
  const [bacSiList, setBacSiList] = useState<BacSi[]>([])
  const [dichVuList, setDichVuList] = useState<DichVu[]>([])
  const [bacSiId, setBacSiId] = useState<number | ''>('')
  const [dichVuId, setDichVuId] = useState<number | ''>('')
  const [hoTen, setHoTen] = useState('')
  const [soDienThoai, setSoDienThoai] = useState('')
  const [email, setEmail] = useState('')
  const [thoiLuongPhut, setThoiLuongPhut] = useState(30)
  const [selectedStart, setSelectedStart] = useState<Date | null>(null)
  const [events, setEvents] = useState<EventInput[]>([])
  const calendarRangeRef = useRef<{ start: Date; end: Date } | null>(null)

  const publicClient = useMemo(() => axios.create({ baseURL: API }), [])

  useEffect(() => {
    void (async () => {
      try {
        const [bs, dv] = await Promise.all([
          publicClient.get<BacSi[]>('/api/public/bac-si'),
          publicClient.get<DichVu[]>('/api/public/dich-vu'),
        ])
        setBacSiList(bs.data)
        setDichVuList(dv.data)
      } catch {
        toast.error('Không tải được danh sách bác sĩ / dịch vụ.')
      }
    })()
  }, [publicClient])

  const loadBusy = useCallback(
    async (doctorId: number, rangeStart: Date, rangeEnd: Date) => {
      try {
        const { data } = await publicClient.get<BusySlot[]>(
          `/api/public/bac-si/${doctorId}/busy-slots`,
          {
            params: {
              from: rangeStart.toISOString(),
              to: rangeEnd.toISOString(),
            },
          }
        )
        const ev: EventInput[] = data.map((slot, i) => ({
          id: `busy-${i}`,
          start: slot.start,
          end: slot.end,
          display: 'background',
          backgroundColor: 'rgba(14, 165, 233, 0.28)',
        }))
        setEvents(ev)
      } catch {
        setEvents([])
      }
    },
    [publicClient]
  )

  const handleDatesSet = useCallback(
    (arg: { start: Date; end: Date }) => {
      calendarRangeRef.current = { start: arg.start, end: arg.end }
      if (typeof bacSiId !== 'number') {
        setEvents([])
        return
      }
      void loadBusy(bacSiId, arg.start, arg.end)
    },
    [bacSiId, loadBusy]
  )

  const onSelect = (arg: DateSelectArg) => {
    setSelectedStart(arg.start)
    toast.message('Đã chọn giờ', { description: arg.start.toLocaleString('vi-VN') })
  }

  const submitBooking = async () => {
    if (typeof bacSiId !== 'number') {
      toast.error('Vui lòng chọn bác sĩ.')
      return
    }
    if (!hoTen.trim()) {
      toast.error('Nhập họ tên.')
      return
    }
    if (!soDienThoai.trim()) {
      toast.error('Nhập số điện thoại.')
      return
    }
    if (!selectedStart) {
      toast.error('Chọn khung giờ trên lịch.')
      return
    }

    try {
      await publicClient.post('/api/public/dat-lich', {
        hoTen: hoTen.trim(),
        soDienThoai: soDienThoai.trim(),
        email: email.trim() || null,
        bacSiId,
        dichVuId: dichVuId === '' ? null : dichVuId,
        ngayGio: selectedStart.toISOString(),
        thoiLuongPhut: thoiLuongPhut || 30,
        ghiChu: null,
      })
      toast.success('Đặt lịch thành công! Phòng khám sẽ liên hệ xác nhận nếu cần.')
      setSelectedStart(null)
      const range = calendarRangeRef.current
      if (typeof bacSiId === 'number' && range) void loadBusy(bacSiId, range.start, range.end)
    } catch (e: unknown) {
      if (axios.isAxiosError(e) && e.response?.status === 409) {
        toast.error('Khung giờ đã trùng lịch bác sĩ. Chọn giờ khác.')
      } else {
        const msg = axios.isAxiosError(e) ? String(e.response?.data) : ''
        toast.error(msg || 'Không tạo được lịch. Kiểm tra dữ liệu hoặc thử lại.')
      }
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50 to-white text-slate-800">
      <header className="border-b border-sky-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-700">Nha khoa Tâm Đức</p>
            <h1 className="text-xl font-bold text-slate-900">Đặt lịch khám</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              to="/"
              className="inline-flex h-9 items-center justify-center rounded-md border border-sky-200 bg-white px-4 text-sm font-medium text-sky-800 hover:bg-sky-50"
            >
              Trang chủ
            </Link>
            <Link
              to="/login"
              className="inline-flex h-9 items-center justify-center rounded-md border border-sky-200 bg-white px-4 text-sm font-medium text-sky-800 hover:bg-sky-50"
            >
              Đăng nhập nhân viên
            </Link>
            <Link
              to="/dashboard"
              className="inline-flex h-9 items-center justify-center rounded-md bg-sky-600 px-4 text-sm font-medium text-white hover:bg-sky-700"
            >
              Khu quản trị
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-6 px-6 py-8 lg:grid-cols-[340px_1fr]">
        <Card className="h-fit border-sky-100 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg text-sky-900">Thông tin của bạn</CardTitle>
            <p className="text-sm text-slate-600">
              Không cần tài khoản. Hệ thống tạo hoặc nhận diện hồ sơ theo <strong>số điện thoại</strong>.
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label className="text-xs font-semibold uppercase tracking-wide text-sky-800">Họ và tên *</Label>
              <Input
                className="border-sky-200"
                value={hoTen}
                onChange={(e) => setHoTen(e.target.value)}
                placeholder="Nguyễn Văn A"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-semibold uppercase tracking-wide text-sky-800">Điện thoại *</Label>
              <Input
                className="border-sky-200"
                value={soDienThoai}
                onChange={(e) => setSoDienThoai(e.target.value)}
                placeholder="0901234567"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-semibold uppercase tracking-wide text-sky-800">Email (tuỳ chọn)</Label>
              <Input
                type="email"
                className="border-sky-200"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ban@email.com"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-semibold uppercase tracking-wide text-sky-800">Bác sĩ *</Label>
              <select
                className="flex h-10 w-full rounded-md border border-sky-200 bg-white px-3 text-sm"
                value={bacSiId === '' ? '' : String(bacSiId)}
                onChange={(e) => setBacSiId(e.target.value ? Number(e.target.value) : '')}
              >
                <option value="">Chọn bác sĩ</option>
                {bacSiList.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.hoTen} ({b.maBacSi})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-semibold uppercase tracking-wide text-sky-800">Dịch vụ</Label>
              <select
                className="flex h-10 w-full rounded-md border border-sky-200 bg-white px-3 text-sm"
                value={dichVuId === '' ? '' : String(dichVuId)}
                onChange={(e) => setDichVuId(e.target.value ? Number(e.target.value) : '')}
              >
                <option value="">Chọn dịch vụ (tuỳ chọn)</option>
                {dichVuList.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.ten} — {d.gia.toLocaleString('vi-VN')} đ
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-semibold uppercase tracking-wide text-sky-800">Thời lượng (phút)</Label>
              <Input
                type="number"
                min={15}
                step={5}
                className="border-sky-200"
                value={thoiLuongPhut}
                onChange={(e) => setThoiLuongPhut(Number(e.target.value) || 30)}
              />
            </div>

            {selectedStart && (
              <p className="rounded-md border border-sky-100 bg-sky-50 px-3 py-2 text-sm">
                <span className="font-semibold text-sky-900">Giờ đã chọn:</span>{' '}
                {selectedStart.toLocaleString('vi-VN')}
              </p>
            )}

            <Button
              className="w-full bg-emerald-600 hover:bg-emerald-700"
              type="button"
              onClick={() => void submitBooking()}
            >
              Xác nhận đặt lịch
            </Button>
          </CardContent>
        </Card>

        <Card className="border-sky-100 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg text-sky-900">Chọn lịch</CardTitle>
            <p className="text-sm text-slate-600">
              Chọn bác sĩ trước — các khung <span className="text-sky-700">xanh nhạt</span> là giờ đã có người đặt.
              Kéo chọn một ô trống.
            </p>
          </CardHeader>
          <CardContent>
            <div className="rounded-lg border border-sky-100 bg-white p-2">
              <FullCalendar
                plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
                initialView="timeGridWeek"
                headerToolbar={{
                  left: 'prev,next today',
                  center: 'title',
                  right: 'dayGridMonth,timeGridWeek,timeGridDay',
                }}
                selectable={typeof bacSiId === 'number'}
                selectMirror
                height="auto"
                contentHeight={560}
                slotMinTime="07:00:00"
                slotMaxTime="20:00:00"
                allDaySlot={false}
                weekends
                events={events}
                datesSet={handleDatesSet}
                select={onSelect}
              />
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
