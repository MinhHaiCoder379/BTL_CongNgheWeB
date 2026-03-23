import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Modal } from '@/components/ui/modal'
import { PaginationBar } from '@/components/PaginationBar'
import { apiClient } from '@/lib/apiClient'
import { getAccessToken } from '@/lib/authToken'
import { isOwnerToken } from '@/lib/jwtRole'
import type { BenhNhan, ChiTietHoaDon, HoaDon, PagedResult } from '@/lib/types'
import { cn } from '@/lib/utils'

const TT_LABEL = ['Chưa TT', 'Một phần', 'Đã TT'] as const
const pageSize = 12

function money(n: number) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n)
}

type Line = { tenDichVuVatTu: string; soLuong: number; donGia: number }

export function InvoicesPage() {
  const [owner, setOwner] = useState(false)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [items, setItems] = useState<HoaDon[]>([])
  const [loading, setLoading] = useState(true)
  const [patientMap, setPatientMap] = useState<Record<number, string>>({})

  const [detail, setDetail] = useState<HoaDon | null>(null)
  const [payRow, setPayRow] = useState<HoaDon | null>(null)
  const [deleteRow, setDeleteRow] = useState<HoaDon | null>(null)

  const [createOpen, setCreateOpen] = useState(false)
  const [cMa, setCMa] = useState('')
  const [cBenhNhan, setCBenhNhan] = useState<number | ''>('')
  const [cNgayLap, setCNgayLap] = useState(() => new Date().toISOString().slice(0, 10))
  const [cDaTt, setCDaTt] = useState(0)
  const [cTt, setCTt] = useState(0)
  const [cGhiChu, setCGhiChu] = useState('')
  const [lines, setLines] = useState<Line[]>([{ tenDichVuVatTu: 'Khám / dịch vụ', soLuong: 1, donGia: 0 }])

  const [pNgayLap, setPNgayLap] = useState('')
  const [pDaTt, setPDaTt] = useState(0)
  const [pTt, setPTt] = useState(0)
  const [pGhiChu, setPGhiChu] = useState('')

  useEffect(() => {
    setOwner(isOwnerToken(getAccessToken()))
  }, [])

  const loadPatients = useCallback(async () => {
    try {
      const { data } = await apiClient.get<PagedResult<BenhNhan>>('/api/BenhNhan', {
        params: { page: 1, pageSize: 500 },
      })
      const pm: Record<number, string> = {}
      data.items.forEach((p) => {
        pm[p.id] = p.hoTen
      })
      setPatientMap(pm)
    } catch {
      /* ignore */
    }
  }, [])

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const { data } = await apiClient.get<PagedResult<HoaDon>>('/api/HoaDon', { params: { page, pageSize } })
      setItems(data.items)
      setTotal(data.total)
    } catch {
      toast.error('Không tải hóa đơn')
    } finally {
      setLoading(false)
    }
  }, [page])

  useEffect(() => {
    void loadPatients()
  }, [loadPatients])

  useEffect(() => {
    void load()
  }, [load])

  const openCreate = () => {
    setCMa(`HD-${Date.now()}`)
    setCBenhNhan('')
    setCNgayLap(new Date().toISOString().slice(0, 10))
    setCDaTt(0)
    setCTt(0)
    setCGhiChu('')
    setLines([{ tenDichVuVatTu: '', soLuong: 1, donGia: 0 }])
    setCreateOpen(true)
  }

  const addLine = () => setLines((x) => [...x, { tenDichVuVatTu: '', soLuong: 1, donGia: 0 }])
  const removeLine = (i: number) => setLines((x) => x.filter((_, j) => j !== i))

  const submitCreate = async () => {
    if (!cMa.trim() || cBenhNhan === '') {
      toast.error('Nhập mã và bệnh nhân')
      return
    }
    const chiTiet = lines
      .filter((l) => l.tenDichVuVatTu.trim())
      .map((l) => ({
        tenDichVuVatTu: l.tenDichVuVatTu.trim(),
        soLuong: l.soLuong,
        donGia: l.donGia,
      }))
    if (chiTiet.length === 0) {
      toast.error('Thêm ít nhất một dòng chi tiết')
      return
    }
    try {
      await apiClient.post('/api/HoaDon', {
        maHoaDon: cMa.trim(),
        benhNhanId: cBenhNhan,
        ngayLap: new Date(cNgayLap + 'T12:00:00').toISOString(),
        daThanhToan: cDaTt,
        trangThaiThanhToan: cTt,
        ghiChu: cGhiChu || null,
        chiTiet,
      })
      toast.success('Đã tạo hóa đơn')
      setCreateOpen(false)
      void load()
    } catch (e: unknown) {
      const d = (e as { response?: { data?: string } })?.response?.data
      toast.error(typeof d === 'string' ? d : 'Không tạo được')
    }
  }

  const openPay = (r: HoaDon) => {
    setPayRow(r)
    setPNgayLap(r.ngayLap.slice(0, 10))
    setPDaTt(r.daThanhToan)
    setPTt(r.trangThaiThanhToan)
    setPGhiChu(r.ghiChu ?? '')
  }

  const submitPay = async () => {
    if (!payRow) return
    try {
      await apiClient.put(`/api/HoaDon/${payRow.id}`, {
        ngayLap: new Date(pNgayLap + 'T12:00:00').toISOString(),
        daThanhToan: pDaTt,
        trangThaiThanhToan: pTt,
        ghiChu: pGhiChu || null,
      })
      toast.success('Đã cập nhật thanh toán')
      setPayRow(null)
      void load()
    } catch {
      toast.error('Không cập nhật được (kiểm tra số đã thanh toán ≤ tổng tiền)')
    }
  }

  const submitDelete = async () => {
    if (!deleteRow) return
    try {
      await apiClient.delete(`/api/HoaDon/${deleteRow.id}`)
      toast.success('Đã xóa')
      setDeleteRow(null)
      void load()
    } catch {
      toast.error('Chỉ Owner mới xóa được')
    }
  }

  return (
    <div className="space-y-6 p-6 md:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Hóa đơn</h1>
          <p className="text-sm text-muted-foreground">Lập hóa đơn, chi tiết dịch vụ, cập nhật thanh toán.</p>
        </div>
        <Button type="button" className="gap-2 self-start" onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Lập hóa đơn mới
        </Button>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead className="border-b border-border bg-muted/40">
              <tr>
                <th className="px-4 py-3 font-medium">Mã</th>
                <th className="px-4 py-3 font-medium">Ngày</th>
                <th className="px-4 py-3 font-medium">Bệnh nhân</th>
                <th className="px-4 py-3 font-medium">Tổng</th>
                <th className="px-4 py-3 font-medium">Còn nợ</th>
                <th className="px-4 py-3 font-medium">TT</th>
                <th className="w-40 px-4 py-3 font-medium">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-muted-foreground">
                    Đang tải…
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-muted-foreground">
                    Chưa có hóa đơn
                  </td>
                </tr>
              ) : (
                items.map((r) => (
                  <tr key={r.id} className="border-b border-border/60 hover:bg-muted/20">
                    <td className="px-4 py-3 font-mono text-xs">{r.maHoaDon}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{new Date(r.ngayLap).toLocaleDateString('vi-VN')}</td>
                    <td className="px-4 py-3">{patientMap[r.benhNhanId] ?? `#${r.benhNhanId}`}</td>
                    <td className="px-4 py-3">{money(r.tongTien)}</td>
                    <td className="px-4 py-3 text-amber-700">{money(r.conNo)}</td>
                    <td className="px-4 py-3">{TT_LABEL[r.trangThaiThanhToan] ?? r.trangThaiThanhToan}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        <Button type="button" variant="ghost" size="sm" onClick={() => setDetail(r)}>
                          Chi tiết
                        </Button>
                        <Button type="button" variant="ghost" size="sm" onClick={() => openPay(r)}>
                          <Pencil className="h-3 w-3" /> TT
                        </Button>
                        {owner && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="text-destructive"
                            onClick={() => setDeleteRow(r)}
                          >
                            <Trash2 className="h-3 w-3" />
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

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Lập hóa đơn" className="max-w-lg">
        <div className="space-y-3">
          <div className="space-y-1">
            <Label>Mã hóa đơn *</Label>
            <Input className="border-border font-mono text-sm" value={cMa} onChange={(e) => setCMa(e.target.value)} />
          </div>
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
            <Label>Ngày lập</Label>
            <Input type="date" className="border-border" value={cNgayLap} onChange={(e) => setCNgayLap(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <Label>Đã thanh toán</Label>
              <Input
                type="number"
                min={0}
                className="border-border"
                value={cDaTt}
                onChange={(e) => setCDaTt(Number(e.target.value) || 0)}
              />
            </div>
            <div className="space-y-1">
              <Label>Trạng thái TT</Label>
              <select
                className="flex h-9 w-full rounded-md border border-border bg-background px-3 text-sm"
                value={cTt}
                onChange={(e) => setCTt(Number(e.target.value))}
              >
                {TT_LABEL.map((l, i) => (
                  <option key={l} value={i}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="space-y-1">
            <Label>Ghi chú</Label>
            <Input className="border-border" value={cGhiChu} onChange={(e) => setCGhiChu(e.target.value)} />
          </div>
          <div className="border-t border-border pt-3">
            <div className="mb-2 flex items-center justify-between">
              <Label>Chi tiết dịch vụ / vật tư</Label>
              <Button type="button" variant="outline" size="sm" onClick={addLine}>
                + Dòng
              </Button>
            </div>
            <div className="space-y-2">
              {lines.map((line, i) => (
                <div key={i} className="grid grid-cols-12 gap-2">
                  <Input
                    className="col-span-5 border-border text-sm"
                    placeholder="Tên"
                    value={line.tenDichVuVatTu}
                    onChange={(e) =>
                      setLines((L) => L.map((x, j) => (j === i ? { ...x, tenDichVuVatTu: e.target.value } : x)))
                    }
                  />
                  <Input
                    type="number"
                    min={1}
                    className="col-span-2 border-border text-sm"
                    value={line.soLuong}
                    onChange={(e) =>
                      setLines((L) => L.map((x, j) => (j === i ? { ...x, soLuong: Number(e.target.value) || 1 } : x)))
                    }
                  />
                  <Input
                    type="number"
                    min={0}
                    className="col-span-3 border-border text-sm"
                    placeholder="Đơn giá"
                    value={line.donGia}
                    onChange={(e) =>
                      setLines((L) => L.map((x, j) => (j === i ? { ...x, donGia: Number(e.target.value) || 0 } : x)))
                    }
                  />
                  <Button type="button" variant="ghost" size="sm" className="col-span-2" onClick={() => removeLine(i)}>
                    Xóa
                  </Button>
                </div>
              ))}
            </div>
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

      <Modal open={!!detail} onClose={() => setDetail(null)} title="Chi tiết hóa đơn" className="max-w-lg">
        {detail && (
          <div className="space-y-3 text-sm">
            <p>
              <span className="text-muted-foreground">Mã:</span> {detail.maHoaDon}
            </p>
            <p>
              <span className="text-muted-foreground">Tổng:</span> {money(detail.tongTien)} —{' '}
              <span className="text-muted-foreground">Đã TT:</span> {money(detail.daThanhToan)} —{' '}
              <span className="text-muted-foreground">Nợ:</span> {money(detail.conNo)}
            </p>
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b">
                  <th className="py-2">Dịch vụ</th>
                  <th className="py-2">SL</th>
                  <th className="py-2">ĐG</th>
                  <th className="py-2">Thành tiền</th>
                </tr>
              </thead>
              <tbody>
                {(detail.chiTiet as ChiTietHoaDon[] | undefined)?.map((c) => (
                  <tr key={c.id} className="border-b border-border/50">
                    <td className="py-2">{c.tenDichVuVatTu}</td>
                    <td className="py-2">{c.soLuong}</td>
                    <td className="py-2">{money(c.donGia)}</td>
                    <td className="py-2">{money(c.thanhTien)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Button type="button" variant="outline" onClick={() => setDetail(null)}>
              Đóng
            </Button>
          </div>
        )}
      </Modal>

      <Modal open={!!payRow} onClose={() => setPayRow(null)} title="Cập nhật thanh toán" className="max-w-md">
        <div className="space-y-3 text-sm">
          {payRow && (
            <p className="text-muted-foreground">
              Tổng {money(payRow.tongTien)} — tối đa đã TT: {money(payRow.tongTien)}
            </p>
          )}
          <div className="space-y-1">
            <Label>Ngày lập</Label>
            <Input type="date" className="border-border" value={pNgayLap} onChange={(e) => setPNgayLap(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label>Đã thanh toán</Label>
            <Input
              type="number"
              min={0}
              className="border-border"
              value={pDaTt}
              onChange={(e) => setPDaTt(Number(e.target.value) || 0)}
            />
          </div>
          <div className="space-y-1">
            <Label>Trạng thái</Label>
            <select
              className="flex h-9 w-full rounded-md border border-border bg-background px-3 text-sm"
              value={pTt}
              onChange={(e) => setPTt(Number(e.target.value))}
            >
              {TT_LABEL.map((l, i) => (
                <option key={l} value={i}>
                  {l}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <Label>Ghi chú</Label>
            <textarea
              className={cn(
                'min-h-[60px] w-full rounded-md border border-border px-3 py-2 text-sm',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
              )}
              value={pGhiChu}
              onChange={(e) => setPGhiChu(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setPayRow(null)}>
              Hủy
            </Button>
            <Button type="button" onClick={() => void submitPay()}>
              Lưu
            </Button>
          </div>
        </div>
      </Modal>

      <Modal open={!!deleteRow} onClose={() => setDeleteRow(null)} title="Xóa hóa đơn?" className="max-w-sm">
        <p className="text-sm text-muted-foreground">Owner. Xóa {deleteRow?.maHoaDon}?</p>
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
