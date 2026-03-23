# Hệ thống Quản lý Phòng khám Nha khoa Tâm Đức — Database Schema

Tài liệu mô tả quan hệ giữa các bảng chính (map với SQL Server + EF Core). Tên bảng tiếng Anh tương ứng entity C#.

## 1. Core (đã có / mở rộng)

| Bảng (Entity) | Mô tả |
|----------------|--------|
| **BenhNhan** (Patients) | Hồ sơ bệnh nhân |
| **BacSi** (Doctors) | Bác sĩ |
| **NhanVien** (Staff) | Nhân viên / lễ tân |
| **TaiKhoan** | Đăng nhập, `VaiTro`: Staff / Owner (có thể mở rộng Doctor) |
| **LichHen** (Appointments) | Lịch hẹn: `BenhNhanId`, `BacSiId`, `NgayGio`, `ThoiLuongPhut` (slot), `DichVuId?`, `TrangThai` |
| **DichVu** (Services) | Danh mục dịch vụ + giá: `Ten`, `MoTa`, `Gia`, `Active` |
| **PhieuKham** | Phiếu khám / EMR header |
| **DonThuoc** / **ChiTietDonThuoc** | Đơn thuốc |
| **HoaDon** / **ChiTietHoaDon** | Hóa đơn & dòng hóa đơn |

## 2. Sơ đồ răng (Tooth Chart)

| Bảng | Mô tả |
|------|--------|
| **SoDoRang** | Một “snapshot” sơ đồ: `BenhNhanId`, `PhieuKhamId?`, `BacSiId?`, `NgayGhi` |
| **ChiTietSoDoRang** | Từng răng: `MaRang` (FDI 11–48), `TrangThai` (Healthy/Caries/…), `MoTa` |

## 3. Phác đồ điều trị (Treatments)

| Bảng | Mô tả |
|------|--------|
| **PhacDoDieuTri** | Gắn `PhieuKhamId`, trạng thái phác đồ |
| **BuocPhacDo** | Từng bước: thứ tự, mô tả, ngày thực hiện, ghi chú vật tư (JSON/text) |

## 4. Kho vật tư (mở rộng sau)

| Bảng gợi ý | Mô tả |
|------------|--------|
| **VatTu** | Mã, tên, đơn vị, tồn kho |
| **PhieuNhapXuat** / **ChiTietPhieuKho** | Nhập/xuất kho |

## 5. Ràng buộc nghiệp vụ

- **Trùng lịch**: Cùng `BacSiId`, hai lịch **không Hủy** có khoảng thời gian `[NgayGio, NgayGio + ThoiLuongPhut)` giao nhau → từ chối tạo/cập nhật.
- **Hóa đơn**: Liên kết chi tiết dịch vụ/vật tư qua `ChiTietHoaDon`; có thể bổ sung `PhacDoDieuTriId` sau.

## 6. File script

- `PhongKhamRHM-BE/PhongKhamRangHamMat/Data/Scripts/Schema_TamDuc_Extensions.sql` — tạo bảng mới + ALTER `LichHen`.
