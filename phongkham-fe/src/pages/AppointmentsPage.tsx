import { useCallback, useEffect, useMemo, useState } from 'react'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'
import type { DateSelectArg, EventClickArg, EventInput } from '@fullcalendar/core'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Modal } from '@/components/ui/modal'
import { PaginationBar } from '@/components/PaginationBar'
import { apiClient } from '@/lib/apiClient'
import { getAccessToken } from '@/lib/authToken'
import { isOwnerToken } from '@/lib/jwtRole'
import type { BacSi, BenhNhan, LichHen, PagedResult } from '@/lib/types'
import { cn } from '@/lib/utils'

const TRANG_THAI_LABEL = ['Chờ', 'Đang khám', 'Đã khám', 'Hủy'] as const
const pageSize = 12

export function AppointmentsPage() {
  const [tab, setTab] = useState<'list' | 'calendar'>('list')
  const [owner, setOwner] = useState(false)

  const [bacSiList, setBacSiList] = useState<BacSi[]>([])
  const [patientMap, setPatientMap] = useState<Record<number, string>>({})
  const [doctorMap, setDoctorMap] = useState<Record<number, string>>({})

  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [items, setItems] = useState<LichHen[]>([])
  const [loading, setLoading] = useState(true)
  const [filterBacSi, setFilterBacSi] = useState<number | ''>('')
  const [filterFrom, setFilterFrom] = useState(() => {
    const d = new Date()
    d.setDate(d.getDate() - 7)
    return d.toISOString().slice(0, 10)
  })
  const [filterTo, setFilterTo] = useState(() => new Date().toISOString().slice(0, 10))

  const [calBacSi, setCalBacSi] = useState<number | ''>('')
  const [events, setEvents] = useState<EventInput[]>([])

  const [createOpen, setCreateOpen] = useState(false)
  const [editRow, setEditRow] = useState<LichHen | null>(null)
  const [deleteRow, setDeleteRow] = useState<LichHen | null>(null)

  const [cBenhNhan, setCBenhNhan] = useState<number | ''>('')
  const [cBacSi, setCBacSi] = useState<number | ''>('')
  const [cDichVu, setCDichVu] = useState<number | ''>('')
  const [cStart, setCStart] = useState('')
  const [cDuration, setCDuration] = useState(30)
  const [cMoTa, setCMoTa] = useState('')
  const [cGhiChu, setCGhiChu] = useState('')
  const [dichVuList, setDichVuList] = useState<{ id: number; ten: string }[]>([])

  const [eNgayGio, setENgayGio] = useState('')
  const [eDuration, setEDuration] = useState(30)
  const [eTrangThai, setETrangThai] = useState(0)
  const [eDichVu, setEDichVu] = useState<number | ''>('')
  const [eMoTa, setEMoTa] = useState('')
  const [eGhiChu, setEGhiChu] = useState('')

  useEffect(() => {
    setOwner(isOwnerToken(getAccessToken()))
  }, [])

  const loadMaps = useCallback(async () => {
    try {
      const [bs, bn] = await Promise.all([
        apiClient.get<PagedResult<BacSi>>('/api/BacSi', { params: { page: 1, pageSize: 200 } }),
        apiClient.get<PagedResult<BenhNhan>>('/api/BenhNhan', { params: { page: 1, pageSize: 500 } }),
      ])
      setBacSiList(bs.data.items)
      const dm: Record<number, string> = {}
      bs.data.items.forEach((b) => {
        dm[b.id] = b.hoTen
      })
      setDoctorMap(dm)
      const pm: Record<number, string> = {}
      bn.data.items.forEach((p) => {
        pm[p.id] = p.hoTen
      })
      setPatientMap(pm)
    } catch {
      toast.error('Không tải danh sách bác sĩ / bệnh nhân')
    }
  }, [])

  useEffect(() => {
    void loadMaps()
  }, [loadMaps])

  useEffect(() => {
    void (async () => {
      try {
        const { data } = await apiClient.get<Array<{ id: number; ten: string }>>('/api/public/dich-vu')
        setDichVuList(data.map((d) => ({ id: d.id, ten: d.ten })))
      } catch {
        setDichVuList([])
      }
    })()
  }, [])

  const loadList = useCallback(async () => {
    setLoading(true)
    try {
      const from = filterFrom ? new Date(filterFrom + 'T00:00:00').toISOString() : undefined
      const to = filterTo ? new Date(filterTo + 'T23:59:59').toISOString() : undefined
      const { data } = await apiClient.get<PagedResult<LichHen>>('/api/LichHen', {
        params: {
          page,
          pageSize,
          from,
          to,
          bacSiId: filterBacSi === '' ? undefined : filterBacSi,
        },
      })
      setItems(data.items)
      setTotal(data.total)
    } catch {
      toast.error('Không tải lịch hẹn')
    } finally {
      setLoading(false)
    }
  }, [page, filterBacSi, filterFrom, filterTo])

  useEffect(() => {
    if (tab === 'list') void loadList()
  }, [tab, loadList])

  const loadCalendarEvents = useCallback(
    async (start: Date, end: Date) => {
      if (calBacSi === '') {
        setEvents([])
        return
      }
      try {
        const { data } = await apiClient.get<PagedResult<LichHen>>('/api/LichHen', {
          params: {
            page: 1,
            pageSize: 500,
            from: start.toISOString(),
            to: end.toISOString(),
            bacSiId: calBacSi,
          },
        })
        const ev: EventInput[] = data.items
          .filter((x) => x.trangThai !== 3)
          .map((x) => ({
            id: String(x.id),
            title: patientMap[x.benhNhanId] || `BN #${x.benhNhanId}`,
            start: x.ngayGio,
            end: new Date(new Date(x.ngayGio).getTime() + (x.thoiLuongPhut || 30) * 60000).toISOString(),
            extendedProps: { row: x },
          }))
        setEvents(ev)
      } catch {
        setEvents([])
      }
    },
    [calBacSi, patientMap]
  )

  const openCreate = () => {
    setCBenhNhan('')
    setCBacSi(filterBacSi !== '' ? filterBacSi : '')
    setCDichVu('')
    setCStart('')
    setCDuration(30)
    setCMoTa('')
    setCGhiChu('')
    setCreateOpen(true)
  }

  const submitCreate = async () => {
    if (cBenhNhan === '' || cBacSi === '' || !cStart) {
      toast.error('Chọn bệnh nhân, bác sĩ và thời gian')
      return
    }
    try {
      await apiClient.post('/api/LichHen', {
        benhNhanId: cBenhNhan,
        bacSiId: cBacSi,
        dichVuId: cDichVu === '' ? null : cDichVu,
        ngayGio: new Date(cStart).toISOString(),
        thoiLuongPhut: cDuration,
        moTaDichVu: cMoTa || null,
        ghiChu: cGhiChu || null,
      })
      toast.success('Đã tạo lịch')
      setCreateOpen(false)
      void loadList()
    } catch (e: unknown) {
      const d = (e as { response?: { data?: string } })?.response?.data
      toast.error(typeof d === 'string' ? d : 'Không tạo được (có thể trùng giờ bác sĩ)')
    }
  }

  const openEdit = (row: LichHen) => {
    setEditRow(row)
    const local = new Date(row.ngayGio)
    const pad = (n: number) => String(n).padStart(2, '0')
    const s = `${local.getFullYear()}-${pad(local.getMonth() + 1)}-${pad(local.getDate())}T${pad(local.getHours())}:${pad(local.getMinutes())}`
    setENgayGio(s)
    setEDuration(row.thoiLuongPhut || 30)
    setETrangThai(row.trangThai)
    setEDichVu(row.dichVuId ?? '')
    setEMoTa(row.moTaDichVu ?? '')
    setEGhiChu(row.ghiChu ?? '')
  }

  const submitEdit = async () => {
    if (!editRow) return
    try {
      await apiClient.put(`/api/LichHen/${editRow.id}`, {
        dichVuId: eDichVu === '' ? null : eDichVu,
        ngayGio: new Date(eNgayGio).toISOString(),
        thoiLuongPhut: eDuration,
        moTaDichVu: eMoTa || null,
        trangThai: eTrangThai,
        ghiChu: eGhiChu || null,
      })
      toast.success('Đã cập nhật lịch')
      setEditRow(null)
      void loadList()
    } catch (e: unknown) {
      const d = (e as { response?: { data?: string } })?.response?.data
      toast.error(typeof d === 'string' ? d : 'Không cập nhật được')
    }
  }

  const submitDelete = async () => {
    if (!deleteRow) return
    try {
      await apiClient.delete(`/api/LichHen/${deleteRow.id}`)
      toast.success('Đã xóa')
      setDeleteRow(null)
      void loadList()
    } catch {
      toast.error('Chỉ Owner mới xóa được')
    }
  }

  const onCalSelect = (arg: DateSelectArg) => {
    setCBacSi(calBacSi === '' ? '' : calBacSi)
    setCStart(arg.startStr.slice(0, 16))
    setCreateOpen(true)
  }

  const onEventClick = (arg: EventClickArg) => {
    const row = arg.event.extendedProps.row as LichHen | undefined
    if (row) openEdit(row)
  }

  const calPlugins = useMemo(() => [dayGridPlugin, timeGridPlugin, interactionPlugin], [])

  return (
    <div className="space-y-6 p-6 md:p-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Lịch hẹn</h1>
          <p className="text-sm text-muted-foreground">Danh sách & lịch — quản lý cho lễ tân / chủ phòng khám.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant={tab === 'list' ? 'default' : 'outline'} onClick={() => setTab('list')}>
            Danh sách
          </Button>
          <Button
            type="button"
            variant={tab === 'calendar' ? 'default' : 'outline'}
            onClick={() => setTab('calendar')}
          >
            Lịch theo bác sĩ
          </Button>
          <Button type="button" variant="secondary" onClick={openCreate}>
            + Lịch mới
          </Button>
        </div>
      </div>

      {tab === 'list' && (
        <>
          <div className="flex flex-wrap gap-3 rounded-xl border border-border bg-card p-4">
            <div className="space-y-1">
              <Label>Từ ngày</Label>
              <Input type="date" className="border-border" value={filterFrom} onChange={(e) => setFilterFrom(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>Đến ngày</Label>
              <Input type="date" className="border-border" value={filterTo} onChange={(e) => setFilterTo(e.target.value)} />
            </div>
            <div className="min-w-[180px] space-y-1">
              <Label>Bác sĩ</Label>
              <select
                className="flex h-9 w-full rounded-md border border-border bg-background px-3 text-sm"
                value={filterBacSi === '' ? '' : String(filterBacSi)}
                onChange={(e) => {
                  setFilterBacSi(e.target.value ? Number(e.target.value) : '')
                  setPage(1)
                }}
              >
                <option value="">Tất cả</option>
                {bacSiList.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.hoTen}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-end">
              <Button type="button" onClick={() => void loadList()}>
                Lọc
              </Button>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[800px] text-left text-sm">
                <thead className="border-b border-border bg-muted/40">
                  <tr>
                    <th className="px-4 py-3 font-medium">Thời gian</th>
                    <th className="px-4 py-3 font-medium">Bệnh nhân</th>
                    <th className="px-4 py-3 font-medium">Bác sĩ</th>
                    <th className="px-4 py-3 font-medium">Trạng thái</th>
                    <th className="w-28 px-4 py-3 font-medium">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-10 text-center text-muted-foreground">
                        Đang tải…
                      </td>
                    </tr>
                  ) : items.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-10 text-center text-muted-foreground">
                        Không có lịch trong khoảng đã chọn
                      </td>
                    </tr>
                  ) : (
                    items.map((r) => (
                      <tr key={r.id} className="border-b border-border/60 hover:bg-muted/20">
                        <td className="px-4 py-3 whitespace-nowrap">
                          {new Date(r.ngayGio).toLocaleString('vi-VN')} ({r.thoiLuongPhut}p)
                        </td>
                        <td className="px-4 py-3">{patientMap[r.benhNhanId] ?? `#${r.benhNhanId}`}</td>
                        <td className="px-4 py-3">{doctorMap[r.bacSiId] ?? `#${r.bacSiId}`}</td>
                        <td className="px-4 py-3">{TRANG_THAI_LABEL[r.trangThai] ?? r.trangThai}</td>
                        <td className="px-4 py-3">
                          <div className="flex gap-1">
                            <Button type="button" variant="ghost" size="sm" onClick={() => openEdit(r)}>
                              Sửa
                            </Button>
                            {owner && (
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="text-destructive"
                                onClick={() => setDeleteRow(r)}
                              >
                                Xóa
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <div className="p-4">
              <PaginationBar page={page} pageSize={pageSize} total={total} onPageChange={setPage} />
            </div>
          </div>
        </>
      )}

      {tab === 'calendar' && (
        <div className="space-y-4 rounded-xl border border-border bg-card p-4">
          <div className="max-w-xs space-y-1">
            <Label>Chọn bác sĩ để xem lịch</Label>
            <select
              className="flex h-9 w-full rounded-md border border-border bg-background px-3 text-sm"
              value={calBacSi === '' ? '' : String(calBacSi)}
              onChange={(e) => setCalBacSi(e.target.value ? Number(e.target.value) : '')}
            >
              <option value="">— Chọn —</option>
              {bacSiList.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.hoTen}
                </option>
              ))}
            </select>
          </div>
          <p className="text-xs text-muted-foreground">
            Kéo chọn khung giờ để mở form tạo lịch (cần chọn bác sĩ trước). Click sự kiện để sửa.
          </p>
          <div className="min-h-[520px]">
            <FullCalendar
              plugins={calPlugins}
              initialView="timeGridWeek"
              headerToolbar={{ left: 'prev,next today', center: 'title', right: 'dayGridMonth,timeGridWeek' }}
              slotMinTime="07:00:00"
              slotMaxTime="20:00:00"
              allDaySlot={false}
              selectable={calBacSi !== ''}
              selectMirror
              events={events}
              datesSet={(arg) => {
                if (calBacSi !== '') void loadCalendarEvents(arg.start, arg.end)
              }}
              select={onCalSelect}
              eventClick={onEventClick}
              height="auto"
            />
          </div>
        </div>
      )}

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Tạo lịch hẹn" className="max-w-md">
        <div className="space-y-3">
          <div className="space-y-1">
            <Label>Bệnh nhân *</Label>
            <select
              className="flex h-9 w-full rounded-md border border-border bg-background px-3 text-sm"
              value={cBenhNhan === '' ? '' : String(cBenhNhan)}
              onChange={(e) => setCBenhNhan(e.target.value ? Number(e.target.value) : '')}
            >
              <option value="">— Chọn —</option>
              {Object.entries(patientMap).map(([id, name]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <Label>Bác sĩ *</Label>
            <select
              className="flex h-9 w-full rounded-md border border-border bg-background px-3 text-sm"
              value={cBacSi === '' ? '' : String(cBacSi)}
              onChange={(e) => setCBacSi(e.target.value ? Number(e.target.value) : '')}
            >
              <option value="">— Chọn —</option>
              {bacSiList.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.hoTen}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <Label>Dịch vụ (tuỳ chọn)</Label>
            <select
              className="flex h-9 w-full rounded-md border border-border bg-background px-3 text-sm"
              value={cDichVu === '' ? '' : String(cDichVu)}
              onChange={(e) => setCDichVu(e.target.value ? Number(e.target.value) : '')}
            >
              <option value="">— Không —</option>
              {dichVuList.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.ten}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <Label>Bắt đầu *</Label>
            <Input
              type="datetime-local"
              className="border-border"
              value={cStart}
              onChange={(e) => setCStart(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <Label>Thời lượng (phút)</Label>
            <Input
              type="number"
              min={15}
              step={5}
              className="border-border"
              value={cDuration}
              onChange={(e) => setCDuration(Number(e.target.value) || 30)}
            />
          </div>
          <div className="space-y-1">
            <Label>Mô tả</Label>
            <textarea
              className={cn(
                'min-h-[60px] w-full rounded-md border border-border bg-background px-3 py-2 text-sm',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
              )}
              value={cMoTa}
              onChange={(e) => setCMoTa(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <Label>Ghi chú</Label>
            <textarea
              className={cn(
                'min-h-[50px] w-full rounded-md border border-border bg-background px-3 py-2 text-sm',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
              )}
              value={cGhiChu}
              onChange={(e) => setCGhiChu(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>
              Hủy
            </Button>
            <Button type="button" onClick={() => void submitCreate()}>
              Lưu
            </Button>
          </div>
        </div>
      </Modal>

      <Modal open={!!editRow} onClose={() => setEditRow(null)} title="Sửa lịch hẹn" className="max-w-md">
        <div className="space-y-3">
          <div className="space-y-1">
            <Label>Thời gian</Label>
            <Input
              type="datetime-local"
              className="border-border"
              value={eNgayGio}
              onChange={(e) => setENgayGio(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <Label>Phút</Label>
            <Input
              type="number"
              min={15}
              className="border-border"
              value={eDuration}
              onChange={(e) => setEDuration(Number(e.target.value) || 30)}
            />
          </div>
          <div className="space-y-1">
            <Label>Trạng thái</Label>
            <select
              className="flex h-9 w-full rounded-md border border-border bg-background px-3 text-sm"
              value={eTrangThai}
              onChange={(e) => setETrangThai(Number(e.target.value))}
            >
              {TRANG_THAI_LABEL.map((l, i) => (
                <option key={l} value={i}>
                  {l}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <Label>Dịch vụ</Label>
            <select
              className="flex h-9 w-full rounded-md border border-border bg-background px-3 text-sm"
              value={eDichVu === '' ? '' : String(eDichVu)}
              onChange={(e) => setEDichVu(e.target.value ? Number(e.target.value) : '')}
            >
              <option value="">— Không —</option>
              {dichVuList.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.ten}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <Label>Mô tả</Label>
            <textarea
              className="min-h-[50px] w-full rounded-md border border-border px-3 py-2 text-sm"
              value={eMoTa}
              onChange={(e) => setEMoTa(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <Label>Ghi chú</Label>
            <textarea
              className="min-h-[50px] w-full rounded-md border border-border px-3 py-2 text-sm"
              value={eGhiChu}
              onChange={(e) => setEGhiChu(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setEditRow(null)}>
              Đóng
            </Button>
            <Button type="button" onClick={() => void submitEdit()}>
              Cập nhật
            </Button>
          </div>
        </div>
      </Modal>

      <Modal open={!!deleteRow} onClose={() => setDeleteRow(null)} title="Xóa lịch?" className="max-w-sm">
        <p className="text-sm text-muted-foreground">Chỉ Owner. Xóa lịch #{deleteRow?.id}?</p>
        <div className="mt-4 flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => setDeleteRow(null)}>
            Hủy
          </Button>
          <Button type="button" variant="destructive" onClick={() => void submitDelete()}>
            Xóa
          </Button>
        </div>
      </Modal>
    </div>
  )
}
