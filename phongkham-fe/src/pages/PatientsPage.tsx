import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Plus, Pencil, Trash2, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Modal } from '@/components/ui/modal'
import { PaginationBar } from '@/components/PaginationBar'
import { apiClient } from '@/lib/apiClient'
import { getAccessToken } from '@/lib/authToken'
import { isOwnerToken } from '@/lib/jwtRole'
import type { BenhNhan, PagedResult } from '@/lib/types'
import { cn } from '@/lib/utils'

const pageSize = 15

export function PatientsPage() {
  const [q, setQ] = useState('')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [items, setItems] = useState<BenhNhan[]>([])
  const [loading, setLoading] = useState(true)
  const [owner, setOwner] = useState(false)

  const [createOpen, setCreateOpen] = useState(false)
  const [editRow, setEditRow] = useState<BenhNhan | null>(null)
  const [deleteRow, setDeleteRow] = useState<BenhNhan | null>(null)

  const [formMa, setFormMa] = useState('')
  const [formHoTen, setFormHoTen] = useState('')
  const [formSdt, setFormSdt] = useState('')
  const [formEmail, setFormEmail] = useState('')
  const [formDiaChi, setFormDiaChi] = useState('')
  const [formNgaySinh, setFormNgaySinh] = useState('')
  const [formGhiChu, setFormGhiChu] = useState('')

  useEffect(() => {
    setOwner(isOwnerToken(getAccessToken()))
  }, [])

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const { data } = await apiClient.get<PagedResult<BenhNhan>>('/api/BenhNhan', {
        params: { page, pageSize, q: q.trim() || undefined },
      })
      setItems(data.items)
      setTotal(data.total)
    } catch {
      toast.error('Không tải được danh sách bệnh nhân')
    } finally {
      setLoading(false)
    }
  }, [page, q])

  useEffect(() => {
    void load()
  }, [load])

  const openCreate = () => {
    setFormMa('')
    setFormHoTen('')
    setFormSdt('')
    setFormEmail('')
    setFormDiaChi('')
    setFormNgaySinh('')
    setFormGhiChu('')
    setCreateOpen(true)
  }

  const openEdit = (r: BenhNhan) => {
    setEditRow(r)
    setFormHoTen(r.hoTen)
    setFormSdt(r.soDienThoai ?? '')
    setFormEmail(r.email ?? '')
    setFormDiaChi(r.diaChi ?? '')
    setFormNgaySinh(r.ngaySinh ? r.ngaySinh.slice(0, 10) : '')
    setFormGhiChu(r.ghiChu ?? '')
  }

  const submitCreate = async () => {
    try {
      await apiClient.post('/api/BenhNhan', {
        maBenhNhan: formMa.trim(),
        hoTen: formHoTen.trim(),
        soDienThoai: formSdt || null,
        email: formEmail || null,
        diaChi: formDiaChi || null,
        ngaySinh: formNgaySinh ? new Date(formNgaySinh).toISOString() : null,
        ghiChu: formGhiChu || null,
      })
      toast.success('Đã thêm bệnh nhân')
      setCreateOpen(false)
      void load()
    } catch (e: unknown) {
      const msg =
        (e as { response?: { data?: string } })?.response?.data?.toString?.() || 'Không tạo được'
      toast.error(msg)
    }
  }

  const submitEdit = async () => {
    if (!editRow) return
    try {
      await apiClient.put(`/api/BenhNhan/${editRow.id}`, {
        hoTen: formHoTen.trim(),
        soDienThoai: formSdt || null,
        email: formEmail || null,
        diaChi: formDiaChi || null,
        ngaySinh: formNgaySinh ? new Date(formNgaySinh).toISOString() : null,
        ghiChu: formGhiChu || null,
      })
      toast.success('Đã cập nhật')
      setEditRow(null)
      void load()
    } catch {
      toast.error('Không cập nhật được')
    }
  }

  const submitDelete = async () => {
    if (!deleteRow) return
    try {
      await apiClient.delete(`/api/BenhNhan/${deleteRow.id}`)
      toast.success('Đã xóa')
      setDeleteRow(null)
      void load()
    } catch {
      toast.error('Chỉ Owner mới xóa được, hoặc lỗi máy chủ')
    }
  }

  return (
    <div className="space-y-6 p-6 md:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Bệnh nhân</h1>
          <p className="text-sm text-muted-foreground">Danh sách hồ sơ bệnh nhân — CRUD qua API.</p>
        </div>
        <Button type="button" onClick={openCreate} className="gap-2 self-start">
          <Plus className="h-4 w-4" />
          Thêm bệnh nhân
        </Button>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-[200px] flex-1 space-y-2">
          <Label>Tìm theo tên / mã</Label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="border-border pl-9"
              value={q}
              placeholder="Nhập tên hoặc mã BN…"
              onChange={(e) => {
                setQ(e.target.value)
                setPage(1)
              }}
            />
          </div>
        </div>
        <Button type="button" variant="secondary" onClick={() => void load()}>
          Tải lại
        </Button>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-border bg-muted/40">
              <tr>
                <th className="px-4 py-3 font-medium">Mã</th>
                <th className="px-4 py-3 font-medium">Họ tên</th>
                <th className="px-4 py-3 font-medium">Điện thoại</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium w-32">Thao tác</th>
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
                    Không có dữ liệu
                  </td>
                </tr>
              ) : (
                items.map((r) => (
                  <tr key={r.id} className="border-b border-border/60 hover:bg-muted/20">
                    <td className="px-4 py-3 font-mono text-xs">{r.maBenhNhan}</td>
                    <td className="px-4 py-3 font-medium">{r.hoTen}</td>
                    <td className="px-4 py-3">{r.soDienThoai ?? '—'}</td>
                    <td className="px-4 py-3 text-muted-foreground">{r.email ?? '—'}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <Button type="button" variant="ghost" size="icon" onClick={() => openEdit(r)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        {owner && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="text-destructive"
                            onClick={() => setDeleteRow(r)}
                          >
                            <Trash2 className="h-4 w-4" />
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

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Thêm bệnh nhân" className="max-w-md">
        <div className="space-y-3">
          <div className="space-y-1">
            <Label>Mã bệnh nhân *</Label>
            <Input className="border-border" value={formMa} onChange={(e) => setFormMa(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label>Họ tên *</Label>
            <Input className="border-border" value={formHoTen} onChange={(e) => setFormHoTen(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label>Điện thoại</Label>
            <Input className="border-border" value={formSdt} onChange={(e) => setFormSdt(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label>Email</Label>
            <Input className="border-border" value={formEmail} onChange={(e) => setFormEmail(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label>Địa chỉ</Label>
            <Input className="border-border" value={formDiaChi} onChange={(e) => setFormDiaChi(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label>Ngày sinh</Label>
            <Input
              type="date"
              className="border-border"
              value={formNgaySinh}
              onChange={(e) => setFormNgaySinh(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <Label>Ghi chú</Label>
            <textarea
              className={cn(
                'flex min-h-[72px] w-full rounded-md border border-border bg-background px-3 py-2 text-sm ring-offset-background',
                'placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
              )}
              value={formGhiChu}
              onChange={(e) => setFormGhiChu(e.target.value)}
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

      <Modal open={!!editRow} onClose={() => setEditRow(null)} title="Sửa bệnh nhân" className="max-w-md">
        <div className="space-y-3">
          <p className="text-xs text-muted-foreground">Mã: {editRow?.maBenhNhan}</p>
          <div className="space-y-1">
            <Label>Họ tên *</Label>
            <Input className="border-border" value={formHoTen} onChange={(e) => setFormHoTen(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label>Điện thoại</Label>
            <Input className="border-border" value={formSdt} onChange={(e) => setFormSdt(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label>Email</Label>
            <Input className="border-border" value={formEmail} onChange={(e) => setFormEmail(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label>Địa chỉ</Label>
            <Input className="border-border" value={formDiaChi} onChange={(e) => setFormDiaChi(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label>Ngày sinh</Label>
            <Input
              type="date"
              className="border-border"
              value={formNgaySinh}
              onChange={(e) => setFormNgaySinh(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <Label>Ghi chú</Label>
            <textarea
              className={cn(
                'flex min-h-[72px] w-full rounded-md border border-border bg-background px-3 py-2 text-sm',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
              )}
              value={formGhiChu}
              onChange={(e) => setFormGhiChu(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setEditRow(null)}>
              Hủy
            </Button>
            <Button type="button" onClick={() => void submitEdit()}>
              Cập nhật
            </Button>
          </div>
        </div>
      </Modal>

      <Modal open={!!deleteRow} onClose={() => setDeleteRow(null)} title="Xóa bệnh nhân?" className="max-w-sm">
        <p className="text-sm text-muted-foreground">
          Xóa <strong>{deleteRow?.hoTen}</strong>? Chỉ dành cho chủ phòng khám (Owner).
        </p>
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
