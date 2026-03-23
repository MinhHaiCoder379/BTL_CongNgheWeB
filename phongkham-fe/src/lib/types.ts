export type PagedResult<T> = {
  items: T[]
  total: number
  page: number
  pageSize: number
}

export type BenhNhan = {
  id: number
  maBenhNhan: string
  hoTen: string
  soDienThoai?: string | null
  email?: string | null
  diaChi?: string | null
  ngaySinh?: string | null
  ghiChu?: string | null
  createdAt: string
}

export type BacSi = {
  id: number
  maBacSi: string
  hoTen: string
  soDienThoai?: string | null
  chuyenMon?: string | null
}

export type NhanVien = {
  id: number
  maNhanVien: string
  hoTen: string
  soDienThoai?: string | null
  email?: string | null
  ngayVaoLam?: string | null
}

export type DichVu = {
  id: number
  maDichVu: string
  ten: string
  moTa?: string | null
  gia: number
  active: boolean
}

export type LichHen = {
  id: number
  benhNhanId: number
  bacSiId: number
  dichVuId?: number | null
  ngayGio: string
  thoiLuongPhut: number
  moTaDichVu?: string | null
  trangThai: number
  ghiChu?: string | null
  createdAt: string
}

export type HoaDon = {
  id: number
  maHoaDon: string
  benhNhanId: number
  ngayLap: string
  tongTien: number
  daThanhToan: number
  conNo: number
  trangThaiThanhToan: number
  ghiChu?: string | null
  createdAt: string
  chiTiet: ChiTietHoaDon[]
}

export type ChiTietHoaDon = {
  id: number
  tenDichVuVatTu: string
  soLuong: number
  donGia: number
  thanhTien: number
}

export type DashboardStats = {
  todayAppointments: number
  todayRevenue: number
  totalDebt: number
}
