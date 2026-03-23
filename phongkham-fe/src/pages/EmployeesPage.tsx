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
import type { NhanVien, PagedResult } from '@/lib/types'

const pageSize = 15

export function EmployeesPage() {
  const [owner, setOwner] = useState(false)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [items, setItems] = useState<NhanVien[]>([])
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')

  const [createOpen, setCreateOpen] = useState(false)
  const [editRow, setEditRow] = useState<NhanVien | null>(null)
  const [deleteRow, setDeleteRow] = useState<NhanVien | null>(null)

  const [fMa, setFMa] = useState('')
  const [fTen, setFTen] = useState('')
  const [fSdt, setFSdt] = useState('')
  const [fEmail, setFEmail] = useState('')
  const [fNgay, setFNgay] = useState('')

  useEffect(() => {
    setOwner(isOwnerToken(getAccessToken()))
  }, [])

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const { data } = await apiClient.get<PagedResult<NhanVien>>('/api/NhanVien', {
        params: { page, pageSize, q: q.trim() || undefined },
      })
      setItems(data.items)
      setTotal(data.total)
    } catch {
      toast.error('Không tải danh sách nhân viên')
    } finally {
      setLoading(false)
    }
  }, [page, q])

  useEffect(() => {
    void load()
  }, [load])

  const openCreate = () => {
    setFMa('')
    setFTen('')
    setFSdt('')
    setFEmail('')
    setFNgay('')
    setCreateOpen(true)
  }

  const openEdit = (r: NhanVien) => {
    setEditRow(r)
    setFTen(r.hoTen)
    setFSdt(r.soDienThoai ?? '')
    setFEmail(r.email ?? '')
    setFNgay(r.ngayVaoLam ? r.ngayVaoLam.slice(0, 10) : '')
  }

  const submitCreate = async () => {
    if (!fMa.trim() || !fTen.trim()) {
      toast.error('Nhập mã và họ tên')
      return
    }
    try {
      await apiClient.post('/api/NhanVien', {
        maNhanVien: fMa.trim(),
        hoTen: fTen.trim(),
        soDienThoai: fSdt || null,
        email: fEmail || null,
        ngayVaoLam: fNgay ? new Date(fNgay + 'T12:00:00').toISOString() : null,
      })
      toast.success('Đã thêm nhân viên')
      setCreateOpen(false)
      void load()
    } catch (e: unknown) {
      const d = (e as { response?: { data?: string } })?.response?.data
      toast.error(typeof d === 'string' ? d : 'Chỉ Owner được thêm')
    }
  }

  const submitEdit = async () => {
    if (!editRow) return
    try {
      await apiClient.put(`/api/NhanVien/${editRow.id}`, {
        hoTen: fTen.trim(),
        soDienThoai: fSdt || null,
        email: fEmail || null,
        ngayVaoLam: fNgay ? new Date(fNgay + 'T12:00:00').toISOString() : null,
      })
      toast.success('Đã cập nhật')
      setEditRow(null)
      void load()
    } catch {
      toast.error('Chỉ Owner được sửa')
    }
  }

  const submitDelete = async () => {
    if (!deleteRow) return
    try {
      await apiClient.delete(`/api/NhanVien/${deleteRow.id}`)
      toast.success('Đã xóa')
      setDeleteRow(null)
      void load()
    } catch {
      toast.error('Chỉ Owner được xóa')
    }
  }

  return (
    <div className="space-y-6 p-6 md:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Nhân viên</h1>
          <p className="text-sm text-muted-foreground">
            Danh sách nhân viên phòng khám. Thêm / sửa / xóa: Owner.
          </p>
        </div>
        {owner && (
          <Button type="button" className="gap-2 self-start" onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Thêm nhân viên
          </Button>
        )}
      </div>

      <div className="flex flex-wrap gap-3">
        <Input
          className="max-w-xs border-border"
          placeholder="Tìm tên / mã…"
          value={q}
          onChange={(e) => {
            setQ(e.target.value)
            setPage(1)
          }}
        />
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
                <th className="px-4 py-3 font-medium">SĐT</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Ngày vào làm</th>
                {owner && <th className="w-28 px-4 py-3 font-medium">Thao tác</th>}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={owner ? 6 : 5} className="px-4 py-10 text-center text-muted-foreground">
                    Đang tải…
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={owner ? 6 : 5} className="px-4 py-10 text-center text-muted-foreground">
                    Không có dữ liệu
                  </td>
                </tr>
              ) : (
                items.map((r) => (
                  <tr key={r.id} className="border-b border-border/60 hover:bg-muted/20">
                    <td className="px-4 py-3 font-mono text-xs">{r.maNhanVien}</td>
                    <td className="px-4 py-3 font-medium">{r.hoTen}</td>
                    <td className="px-4 py-3">{r.soDienThoai ?? '—'}</td>
                    <td className="px-4 py-3 text-muted-foreground">{r.email ?? '—'}</td>
                    <td className="px-4 py-3">
                      {r.ngayVaoLam ? new Date(r.ngayVaoLam).toLocaleDateString('vi-VN') : '—'}
                    </td>
                    {owner && (
                      <td className="px-4 py-3">
                        <div className="flex gap-1">
                          <Button type="button" variant="ghost" size="icon" onClick={() => openEdit(r)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="text-destructive"
                            onClick={() => setDeleteRow(r)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    )}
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

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Thêm nhân viên" className="max-w-md">
        <div className="space-y-3">
          <div className="space-y-1">
            <Label>Mã nhân viên *</Label>
            <Input className="border-border" value={fMa} onChange={(e) => setFMa(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label>Họ tên *</Label>
            <Input className="border-border" value={fTen} onChange={(e) => setFTen(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label>SĐT</Label>
            <Input className="border-border" value={fSdt} onChange={(e) => setFSdt(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label>Email</Label>
            <Input className="border-border" value={fEmail} onChange={(e) => setFEmail(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label>Ngày vào làm</Label>
            <Input type="date" className="border-border" value={fNgay} onChange={(e) => setFNgay(e.target.value)} />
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

      <Modal open={!!editRow} onClose={() => setEditRow(null)} title="Sửa nhân viên" className="max-w-md">
        <p className="mb-2 text-xs text-muted-foreground">Mã: {editRow?.maNhanVien}</p>
        <div className="space-y-3">
          <div className="space-y-1">
            <Label>Họ tên *</Label>
            <Input className="border-border" value={fTen} onChange={(e) => setFTen(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label>SĐT</Label>
            <Input className="border-border" value={fSdt} onChange={(e) => setFSdt(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label>Email</Label>
            <Input className="border-border" value={fEmail} onChange={(e) => setFEmail(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label>Ngày vào làm</Label>
            <Input type="date" className="border-border" value={fNgay} onChange={(e) => setFNgay(e.target.value)} />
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

      <Modal open={!!deleteRow} onClose={() => setDeleteRow(null)} title="Xóa nhân viên?" className="max-w-sm">
        <p className="text-sm text-muted-foreground">Xóa {deleteRow?.hoTen}?</p>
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
