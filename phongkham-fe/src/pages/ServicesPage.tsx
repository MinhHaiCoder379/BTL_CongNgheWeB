import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Plus, Pencil } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Modal } from '@/components/ui/modal'
import { apiClient } from '@/lib/apiClient'
import { getAccessToken } from '@/lib/authToken'
import { isOwnerToken } from '@/lib/jwtRole'
import type { DichVu } from '@/lib/types'
import { cn } from '@/lib/utils'

export function ServicesPage() {
  const [owner, setOwner] = useState(false)
  const [items, setItems] = useState<DichVu[]>([])
  const [loading, setLoading] = useState(true)

  const [createOpen, setCreateOpen] = useState(false)
  const [editRow, setEditRow] = useState<DichVu | null>(null)

  const [fMa, setFMa] = useState('')
  const [fTen, setFTen] = useState('')
  const [fMoTa, setFMoTa] = useState('')
  const [fGia, setFGia] = useState(0)
  const [fActive, setFActive] = useState(true)

  useEffect(() => {
    setOwner(isOwnerToken(getAccessToken()))
  }, [])

  const load = useCallback(async () => {
    setLoading(true)
    try {
      if (isOwnerToken(getAccessToken())) {
        const { data } = await apiClient.get<DichVu[]>('/api/DichVu')
        setItems(data)
      } else {
        const { data } = await apiClient.get<DichVu[]>('/api/public/dich-vu')
        setItems(data.map((d) => ({ ...d, active: true })))
      }
    } catch {
      toast.error('Không tải danh sách dịch vụ')
      setItems([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const openCreate = () => {
    setFMa('')
    setFTen('')
    setFMoTa('')
    setFGia(0)
    setFActive(true)
    setCreateOpen(true)
  }

  const openEdit = (r: DichVu) => {
    setEditRow(r)
    setFTen(r.ten)
    setFMoTa(r.moTa ?? '')
    setFGia(r.gia)
    setFActive(r.active)
  }

  const submitCreate = async () => {
    if (!fMa.trim() || !fTen.trim()) {
      toast.error('Nhập mã và tên dịch vụ')
      return
    }
    try {
      await apiClient.post('/api/DichVu', {
        maDichVu: fMa.trim(),
        ten: fTen.trim(),
        moTa: fMoTa || null,
        gia: fGia,
        active: fActive,
      })
      toast.success('Đã thêm dịch vụ')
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
      await apiClient.put(`/api/DichVu/${editRow.id}`, {
        ten: fTen.trim(),
        moTa: fMoTa || null,
        gia: fGia,
        active: fActive,
      })
      toast.success('Đã cập nhật')
      setEditRow(null)
      void load()
    } catch {
      toast.error('Chỉ Owner được sửa')
    }
  }

  const money = (n: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n)

  return (
    <div className="space-y-6 p-6 md:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dịch vụ</h1>
          <p className="text-sm text-muted-foreground">
            {owner
              ? 'Owner: quản lý đầy đủ (bao gồm dịch vụ ẩn). Nhân viên chỉ xem danh sách công khai.'
              : 'Xem dịch vụ đang mở cho khách (public API).'}
          </p>
        </div>
        {owner && (
          <Button type="button" className="gap-2 self-start" onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Thêm dịch vụ
          </Button>
        )}
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-border bg-muted/40">
              <tr>
                <th className="px-4 py-3 font-medium">Mã</th>
                <th className="px-4 py-3 font-medium">Tên</th>
                <th className="px-4 py-3 font-medium">Giá</th>
                {owner && <th className="px-4 py-3 font-medium">Hiển thị</th>}
                {owner && <th className="w-24 px-4 py-3 font-medium">Sửa</th>}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={owner ? 5 : 3} className="px-4 py-10 text-center text-muted-foreground">
                    Đang tải…
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={owner ? 5 : 3} className="px-4 py-10 text-center text-muted-foreground">
                    Không có dữ liệu
                  </td>
                </tr>
              ) : (
                items.map((r) => (
                  <tr key={r.id} className="border-b border-border/60 hover:bg-muted/20">
                    <td className="px-4 py-3 font-mono text-xs">{r.maDichVu}</td>
                    <td className="px-4 py-3">
                      <div className="font-medium">{r.ten}</div>
                      {r.moTa && <div className="text-xs text-muted-foreground">{r.moTa}</div>}
                    </td>
                    <td className="px-4 py-3">{money(r.gia)}</td>
                    {owner && (
                      <td className="px-4 py-3">{r.active ? 'Có' : 'Ẩn'}</td>
                    )}
                    {owner && (
                      <td className="px-4 py-3">
                        <Button type="button" variant="ghost" size="icon" onClick={() => openEdit(r)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Thêm dịch vụ" className="max-w-md">
        <div className="space-y-3">
          <div className="space-y-1">
            <Label>Mã dịch vụ *</Label>
            <Input className="border-border" value={fMa} onChange={(e) => setFMa(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label>Tên *</Label>
            <Input className="border-border" value={fTen} onChange={(e) => setFTen(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label>Mô tả</Label>
            <textarea
              className={cn(
                'min-h-[60px] w-full rounded-md border border-border px-3 py-2 text-sm',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
              )}
              value={fMoTa}
              onChange={(e) => setFMoTa(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <Label>Giá (VND)</Label>
            <Input
              type="number"
              min={0}
              className="border-border"
              value={fGia}
              onChange={(e) => setFGia(Number(e.target.value) || 0)}
            />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={fActive} onChange={(e) => setFActive(e.target.checked)} />
            Đang hoạt động (hiện trên public)
          </label>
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

      <Modal open={!!editRow} onClose={() => setEditRow(null)} title="Sửa dịch vụ" className="max-w-md">
        <p className="mb-2 text-xs text-muted-foreground">Mã: {editRow?.maDichVu}</p>
        <div className="space-y-3">
          <div className="space-y-1">
            <Label>Tên *</Label>
            <Input className="border-border" value={fTen} onChange={(e) => setFTen(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label>Mô tả</Label>
            <textarea
              className="min-h-[60px] w-full rounded-md border border-border px-3 py-2 text-sm"
              value={fMoTa}
              onChange={(e) => setFMoTa(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <Label>Giá</Label>
            <Input
              type="number"
              min={0}
              className="border-border"
              value={fGia}
              onChange={(e) => setFGia(Number(e.target.value) || 0)}
            />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={fActive} onChange={(e) => setFActive(e.target.checked)} />
            Đang hoạt động
          </label>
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
    </div>
  )
}
